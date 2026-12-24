#!/usr/bin/env python3
"""Read-only AMME media audit. Use --write-dimensions to refresh the local JSON map."""
from argparse import ArgumentParser
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import re
import shutil
import subprocess
import sys
from PIL import Image, ExifTags
from PIL.IptcImagePlugin import getiptcinfo

parser=ArgumentParser(description=__doc__)
parser.add_argument('root',nargs='?',default='work',type=Path)
parser.add_argument('--write-dimensions',action='store_true')
args=parser.parse_args()
root=args.root.resolve()
assets=root/'assets'
album=root/'albums.js'
out=Path(__file__).resolve().with_name('dimensions.json')
errors=[]
photo_types={'.jpg':'JPEG','.jpeg':'JPEG','.png':'PNG','.webp':'WEBP'}
technical={'ResolutionUnit','ExifOffset','XResolution','YResolution','Orientation','ColorSpace','ExifImageWidth','ExifImageHeight'}
video_tags={'major_brand','minor_version','compatible_brands','encoder','language','handler_name','vendor_id'}
dims={}
counts=Counter()
sizes=Counter()
data=album.read_text(encoding='utf-8')
obj=re.search(r'\bconst\s+pictureIDs\s*=\s*',data)
if not obj:
    sys.exit('Missing pictureIDs in albums.js')
ids,_=json.JSONDecoder().raw_decode(data[obj.end():])
if not isinstance(ids,dict) or not ids:
    sys.exit('Empty or invalid pictureIDs')
expected=set()
for key,stem in ids.items():
    if not re.fullmatch(r'[a-zA-Z0-9_-]+',stem):
        errors.append(f'Invalid media reference: {key}')
        continue
    expected.add(stem+'.webp')
    if stem.startswith('photo'):
        expected.add(stem+'-sm.webp')
    if key.startswith('clip'):
        expected.add(stem+'.mp4')
for slot in re.findall(r"['\"]((?:p\d+[pfw]|s\d+|g\d+|l|clip\d+)-\d+)['\"]",data):
    if slot not in ids:
        errors.append('Unknown slot '+slot)
for group,items in re.findall(r"keysFor\('([^']+)','([\d ]+)'\)",data):
    for num in items.split():
        slot=f'{group}-{int(num):02}'
        if slot not in ids:
            errors.append('Unknown keysFor slot '+slot)
files=sorted(f for f in assets.rglob('*') if f.is_file())
studio={f.name for f in files if f.parent==assets/'studio'}
for missing in sorted(expected-studio):
    errors.append('Missing '+missing)
for extra in sorted(studio-expected):
    errors.append('Unmapped studio file '+extra)
clips=[]
for f in files:
    key=f.relative_to(root).as_posix()
    ext=f.suffix.lower()
    counts[ext]+=1
    sizes[ext]+=f.stat().st_size
    if f.is_symlink() or not f.stat().st_size:
        errors.append(key+': unexpected symlink or empty file')
        continue
    if ext=='.mp4':
        clips.append(f)
        continue
    if ext not in photo_types:
        errors.append(key+': unknown media type')
        continue
    try:
        with Image.open(f) as im:
            im.verify()
        with Image.open(f) as im:
            im.load()
            if im.format!=photo_types[ext] or min(im.size)<=0 or getattr(im,'n_frames',1)!=1:
                errors.append(key+': image format or geometry')
            dims[key]=list(im.size)
            exif=im.getexif()
            fields={ExifTags.TAGS.get(k,str(k)) for k in list(exif)+list(exif.get_ifd(34665))}
            for label in sorted(fields-technical):
                errors.append(key+': unexpected EXIF '+label)
            if exif.get(274,1)!=1:
                errors.append(key+': EXIF orientation mismatch')
            if fields:
                counts['technical_exif']+=1
            if getiptcinfo(im) or im.info.get('xmp') or im.info.get('comment') or getattr(im,'text',{}):
                errors.append(key+': embedded IPTC, XMP or text')
            if ext=='.webp' and ('exif' in im.info or 'icc_profile' in im.info):
                errors.append(key+': webp contains extra metadata')
    except Exception as e:
        errors.append(key+': '+str(e))
for key,(w,h) in dims.items():
    if key.endswith('-sm.webp'):
        W,H=dims.get(key.replace('-sm.webp','.webp'),[0,0])
        if W<w or H<h or abs(w*H-h*W)>max(W,H)*1.5:
            errors.append(key+': check thumbnail aspect ratio')
if args.write_dimensions and not errors:
    out.write_text(json.dumps(dims,sort_keys=True,separators=(',',':'))+'\n',encoding='utf-8')
elif out.exists() and json.loads(out.read_text())!=dims:
    errors.append('Dimensions map differs from current assets')
print(f'{len(dims)} images. {len(ids)} slots, {len(set(ids.values()))} media IDs, {len(expected)} required studio files. Counts: {dict(counts)}. Bytes: {dict(sizes)}',flush=True)
for ext in photo_types:
    rows=[(w*h,w,h) for k,(w,h) in dims.items() if k.endswith(ext)]
    if rows:
        print(ext,'smallest and largest by area',min(rows)[1:],max(rows)[1:],flush=True)
def check_video(f):
    def run(cmd):
        p=subprocess.run(cmd,capture_output=True,text=True,timeout=90)
        if p.returncode or p.stderr.strip():
            raise ValueError(f'{cmd[0]} returned {p.returncode}: {p.stderr[:240]}')
        return p.stdout
    meta=json.loads(run(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(f)]))
    streams=meta['streams']
    if len(streams)!=1 or streams[0]['codec_type']!='video' or streams[0]['codec_name']!='h264':
        raise ValueError('Expected one H.264 video track without audio or data tracks')
    stream=streams[0]
    width,height=stream['width'],stream['height']
    seconds=float(stream['duration'])
    if min(width,height,seconds,int(stream['nb_frames']))<=0:
        raise ValueError('Invalid geometry, duration or frame count')
    for part in [stream,meta['format']]:
        unrecognized=set(part.get('tags',{}))-video_tags
        if unrecognized:
            raise ValueError('Unexpected tags: '+','.join(sorted(unrecognized)))
    w,h=dims[f.with_suffix('.webp').relative_to(root).as_posix()]
    if abs(width*h-height*w)>max(width,height)*1.5:
        raise ValueError('Poster aspect ratio mismatch')
    if shutil.which('ffmpeg'):
        run(['ffmpeg','-nostdin','-v','error','-xerror','-threads','1','-i',str(f),'-f','null','-'])
    return (width,height),seconds
if not clips:
    errors.append('No clips to audit')
elif not shutil.which('ffprobe'):
    errors.append('ffprobe unavailable, video audit skipped')
else:
    durations=[]
    frames=Counter()
    with ThreadPoolExecutor(max_workers=3) as pool:
        pending={f:pool.submit(check_video,f) for f in clips}
        for f,t in pending.items():
            try:
                size,seconds=t.result()
                durations.append(seconds)
                frames[size]+=1
            except Exception as e:
                errors.append(f.name+': '+str(e))
    print(f'{len(durations)} clips, {sum(durations):.2f} s, {dict(frames)}. Full video decode: {bool(shutil.which("ffmpeg"))}')
if errors:
    print('\n'.join(errors[:40]),file=sys.stderr)
    sys.exit(f'{len(errors)} media errors')
print('AMME media audit passed')
