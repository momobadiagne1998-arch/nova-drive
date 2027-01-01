# publie le jeu : les téléphones le téléchargent à l'ouverture. Argument : numéro de version
set -e; cd /home/claude
V=$1; D=/home/claude/nova-drive
python3 - <<'PY'
s=open('/home/claude/course.html').read().replace('<button data-p="multi">En ligne</button>','').replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','three.min.js')
head=open('/tmp/apk/assets/index.html').read().split('<title>')[0]
open('/tmp/apk/assets/index.html','w').write(head+s+'\n</body></html>\n')
PY
F="carrosserie.js boutique.js reseau.js conduite.js realisme.js metiers.js vehicules.js aero.js monde.js rp.js defi.js"
cp $F /tmp/apk/assets/
mkdir -p $D/jeu
(cd /tmp/apk/assets && cp index.html three.min.js $F $D/jeu/)
{ echo $V; (cd $D/jeu && ls); } > $D/version.txt
echo $V > /tmp/apk/assets/version.txt
