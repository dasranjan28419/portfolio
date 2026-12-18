"""Create a public thought and update its index. Does not publish anything."""
import argparse, datetime, json
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--date',required=True,type=datetime.date.fromisoformat)
g=p.add_mutually_exclusive_group(required=True); g.add_argument('--text'); g.add_argument('--file',type=Path)
a=p.parse_args(); text=(a.text if a.text is not None else a.file.read_text()).strip()
if not text: p.error('Thought text must not be empty')
directory=Path(__file__).resolve().parents[1]/'thoughts'; index=directory/'index.json'
files=json.loads(index.read_text()); stem=a.date.isoformat(); name=stem+'.json'; number=2
while (directory/name).exists(): name=f'{stem}-{number}.json'; number+=1
(directory/name).write_text(json.dumps({'date':stem,'text':text},ensure_ascii=False,indent=2)+'\n')
files.append(name); index.write_text(json.dumps(files,indent=2)+'\n'); print('Created thoughts/'+name)
