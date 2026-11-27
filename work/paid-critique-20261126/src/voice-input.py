"""Prepare one utterance per written breath group for the temporary Mandarin track."""
import json
from pathlib import Path
root = Path(__file__).resolve().parents[1]
shots = []
for line in (root/'src/分镜.txt').read_text().splitlines():
    if line.startswith('# '):
        title, action = line[2:].split(' | ')
        shots.append(dict(title=title, action=action, cues=[]))
    elif line.strip():
        shots[-1]['cues'].append(line)
items = []
for s, shot in enumerate(shots,1):
    for i, cue in enumerate(shot['cues'],1):
        key = f'{s:02d}-{i:02d}'
        spoken = cue.replace(' 6.2 ', '六点二').replace(' 7.7 ', '七点七')
        (root/'.tmp'/f'{key}.txt').write_text(spoken)
        items.append(key)
(root/'.tmp/utterances.json').write_text(json.dumps(items))
