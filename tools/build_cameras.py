#!/usr/bin/env python3
"""Add predicted cameras to a gallery scene, so the viewer draws a frustum per input frame.

    python3 tools/build_cameras.py cameras-in.json [more.json ...]

Each input file describes one scene:

    {
      "scene": "cats",                      # folder name under assets/gallery/
      "frustumScale": 0.07,                 # optional: frustum depth as a fraction of the scene's median depth
      "cameras": [
        {
          "image": "assets/gallery/cats/input-1.jpg",   # the frame shown inside the frustum
          "cam_to_cloud": [[...4x4...]],                # camera-to-world pose, OpenCV camera axes (x right, y down, z forward)
          "fx": 587.5,                                  # focal length in pixels at the size given below
          "width": 518, "height": 518                   # size of the image the model saw
        }
      ]
    }

"cam_to_cloud" must be expressed in the same coordinates as the scene's exported point cloud
(x right, y up, z forward, i.e. after every alignment / crop transform the export applied to the points),
so export the cameras from the same step that writes points-00.bin.gz.

Writes assets/gallery/<scene>/cameras.json.js (the frames are embedded, so it also works from file://)
and marks the scene in static/offline-data.js. Needs ffmpeg on PATH to shrink the embedded frames.
"""
import base64, json, os, subprocess, sys

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THUMB = 384   # longer side of the embedded frame, in pixels


def thumbnail(path):
    scale = "scale='if(gt(iw,ih),min(%d,iw),-2)':'if(gt(iw,ih),-2,min(%d,ih))'" % (THUMB, THUMB)
    try:
        data = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', scale, '-frames:v', '1', '-q:v', '5', '-f', 'mjpeg', '-'],
                              check=True, capture_output=True).stdout
    except (OSError, subprocess.CalledProcessError):
        data = open(path, 'rb').read()
        if not path.lower().endswith(('.jpg', '.jpeg')):
            raise SystemExit('ffmpeg is needed to embed %s' % path)
    return 'data:image/jpeg;base64,' + base64.b64encode(data).decode('ascii')


def build(spec_path):
    spec = json.load(open(spec_path, encoding='utf-8'))
    scene = spec['scene']
    folder = os.path.join(SITE, 'assets', 'gallery', scene)
    if not os.path.isdir(folder):
        raise SystemExit('No such gallery scene: %s' % scene)
    cameras = []
    for camera in spec['cameras']:
        m = camera['cam_to_cloud']
        column = lambda j, sign=1: [sign * float(m[i][j]) for i in range(3)]
        cameras.append({
            'C': column(3),
            'R': [column(0), column(1, -1), column(2)],      # rows: right, up, forward
            'f': float(camera['fx']), 'width': int(camera['width']), 'height': int(camera['height']),
            'image': thumbnail(os.path.join(SITE, camera['image'])),
        })
    out = {'cameras': cameras}
    if 'frustumScale' in spec:
        out['frustumScale'] = float(spec['frustumScale'])
    key = 'assets/gallery/%s/cameras.json' % scene
    payload = base64.b64encode(json.dumps(out, separators=(',', ':')).encode('utf-8')).decode('ascii')
    with open(os.path.join(folder, 'cameras.json.js'), 'w', encoding='ascii') as handle:
        handle.write('window.OPENVGL_OFFLINE.deliver(%s,"%s");\n' % (json.dumps(key), payload))

    data_path = os.path.join(SITE, 'static', 'offline-data.js')
    text = open(data_path, encoding='utf-8').read()
    start, end = text.index('{'), text.rindex('}') + 1
    data = json.loads(text[start:end])
    data['assets/gallery/%s/cloud.json' % scene]['cameras'] = key
    with open(data_path, 'w', encoding='utf-8') as handle:
        handle.write(text[:start] + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + text[end:])
    print('%s: %d cameras' % (scene, len(cameras)))


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    for path in sys.argv[1:]:
        build(path)
