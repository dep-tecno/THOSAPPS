# THOSRedTAPE · Fitxa d'inici

La portada és `index.html`; el tràmit Fitxa d'inici és `fitxa-inici.html` i la Programació anual és `programacio.html`. El fitxer `../fitxa-inici.html` només redirigeix a l'entrada de la Fitxa. Els altres `fitxa-*.js` de l'arrel del projecte són prototips històrics i no formen part de la publicació.

## Dades i funcionament

- `fitxa-cataleg-eso.js` conté els sabers i les competències del buidatge curricular. `fitxa-orientacions-eso.js` conté les propostes per cursos extretes dels nou PDF locals. Les orientacions no substitueixen el currículum oficial.
- El manifest `orientacionsESOManifest` inclou la versió de l'estructura, el SHA-256 de cada PDF, i els recomptes de continguts, essencials i subtemes per curs. Les matèries i cursos sense PDF específic conserven el catàleg general; Música de 3r n'és un exemple.
- La Fitxa mostra primer les propostes del curs, agrupades per blocs i subtemes. Seleccionar una proposta crea una SA amb tots els continguts triats; els detalls permeten desmarcar-ne. Es poden consultar altres cursos i afegir continguts propis.
- Les correspondències de Tecnologia i Digitalització estan curades. Per a les altres matèries es calcula una coincidència textual determinista, amb puntuació i estat `textual`, `aproximada` o `sense-coincidencia`. Si no hi ha coincidència suficient, no es marca cap saber automàtic i el professor ha de revisar la SA abans de continuar. Aquestes correspondències encara no equivalen a una revisió didàctica de cada matèria.
- El pas 4 permet fusionar SA sense perdre els continguts d'origen, les competències, els sabers ni les hores. El projecte JSON conserva aquestes dades i la Fitxa es pot recuperar més tard.
- A l'ESO, el selector inclou l'optativa pròpia del centre. El docent indica el nom, la matèria mare del catàleg, el grup i un únic quatrimestre de quatre mesos; el JSON conserva aquesta identificació, el període i la seqüenciació. Les dates i les hores de les SA es limiten a aquest període.
- La Programació anual importa el mateix JSON i hi reutilitza la matèria mare, el grup, el quatrimestre, les competències, els sabers i les SA. En una optativa, el Word identifica el període i fa servir la columna «Quatrimestre» en lloc de distribuir les SA entre trimestres.

Tot el procés d'ús funciona localment al navegador, sense backend ni IA.

## Manteniment

Els PDF originals es guarden localment a `../Orientacions curriculras per cursos` i no són necessaris per executar la web. Per regenerar les dades, posa els nou PDF en aquesta carpeta i instal·la Python amb `pypdf` i `scikit-learn`:

```powershell
python -m pip install pypdf scikit-learn
python THOSRedTAPE/preparar-orientacions-eso.py
python THOSRedTAPE/preparar-orientacions-eso.py --check
node proves-json/verificar-orientacions.cjs
```

La regeneració és determinista. `--check` falla si els PDF, l'extractor o el catàleg generat deixen de coincidir. Abans de publicar una actualització, cal revisar els canvis en els subtemes i les correspondències, executar aquestes comprovacions i mantenir els identificadors de projecte JSON compatibles.

## Límit de cobertura

La carpeta de fonts disponible conté orientacions de Tecnologia i Digitalització, Biologia i Geologia, Física i Química, Matemàtiques, Música, Educació Física, Llengües, Llengües Estrangeres i Geografia i Història. Els PDF de Llengües i de Llengües Estrangeres serveixen per a diversos selectors de matèria. Les altres matèries de l'ESO continuen amb el catàleg general fins que tinguin una font per curs revisada.
