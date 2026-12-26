"""Usage: python tools/import.py unpacked-review-directory upstream-data-directory"""
import json
from pathlib import Path
import subprocess
import sys

review, upstream = map(Path, sys.argv[1:])
def words(name):
    return set((review/(name+'-proposed.txt')).read_text().split())

pools = [words('answers-'+level) for level in ['easy','standard','challenging']]
assert list(map(len,pools)) == [865,1676,2208]
assert pools[0] < pools[1] < pools[2] == words('answers') < words('guesses')
assert len(words('guesses')) == 11939
assert words('guesses') <= set(Path('words.txt').read_text().split())
proposed=json.loads((review/'definitions-proposed.json').read_text())
assert proposed.keys()==pools[2]

# Conservative answer holds. All entries remain playable guesses.
holds={
 'Sensitive, disparaging or age-inappropriate wording or sense':
 'strip toddy blitz lifer binge curvy frisk poker abort abuse baldy barmy batty biddy bigot booze boozy bosom bowel chump cigar corky crone cured curse death detox doped dopey drunk dummy dumpy dunce dweeb enema fatso fatty filth fixer freak hater idiot igloo jihad klutz lager leper loony loopy loser lynch moron ninny noose nutty obese pagan pinot potty pygmy rifle sahib slain slave softy spook stein tipsy tramp twerp urine vodka vomit wacky wager welch yokel',
 'Plural, abbreviation or shortened form':
 'deeds elves maths rings teeth wings intro kinda micro snafu telex telly',
 'Specialist, dated, obscure or ambiguous proposed sense':
 'anise aegis aggro amino apnea augur babel bairn bally begum bijou boney brill bronc bream comer crore croup deary dhoti djinn edema fakir firth kappa marge muzzy palsy prima primo punky renal rummy senna serge sinus spitz sutra takin tansy vroom wally'
}
held=set()
for group in holds.values():
    assert set(group.split())<=pools[2],set(group.split())-pools[2]
    held.update(group.split())

# Zero-based Wordset meanings in the verified source blobs.
replace=dict(soapy=1,dirty=1,onset=1,smoke=6,bongo=1,round=3,water=1,chair=1,fruit=2,clean=1,money=1,grape=1,honor=5,nurse=1,scold=1,teddy=1,crust=2,sting=1,blimp=0,brand=4,great=1,green=0,jerky=2,lemon=3,ounce=1,
 panda=1,right=5,sleep=1,storm=1,trash=3,white=2,drink=2,black=2,stone=3,
 pearl=1,dream=2,catch=1,cling=1,watch=2,heart=3,lucky=2,house=1,
 shock=3,grass=3,noisy=1,sound=9,stain=1,pinch=1)
definitions={}
blobs={}
for letter in 'abcdefghijklmnopqrstuvwxyz':
    path=upstream/(letter+'.json')
    blob=subprocess.check_output(['git','hash-object',path],text=True).strip()
    blobs[letter]=blob
    entries={k.lower():v for k,v in json.loads(path.read_text()).items()}
    for w,d in proposed.items():
        if w[0]!=letter:continue
        assert blob==d['source_blob']
        meanings=[m['def'] for m in entries[w]['meanings']]
        assert d['definition'] in meanings
        if w not in held:
            definitions[w.upper()]=meanings[replace[w]] if w in replace else d['definition']
assert len(definitions)==2208-len(held)
tiers=[]
previous=set()
for pool in pools:
    tiers.append(sorted(w.upper() for w in pool-previous-held))
    previous=pool
    print(len(pool-held))
for path,obj in [('data.json',dict(tiers=tiers,definitions=definitions,license='THIRD_PARTY.md')),
                 ('docs/editorial.json',dict(holds=holds,meaningIndex=replace,sourceBlobs=blobs))]:
    Path(path).write_text(json.dumps(obj,indent=2,sort_keys=True)+'\n')
