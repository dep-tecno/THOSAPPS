# THOSBOARD

El professor crea una sessió, mostra el codi de sis xifres a la pissarra i prem **Obre PDF, Word o PowerPoint**. L’alumnat entra automàticament amb aquest codi. Qui arriba tard veu la pàgina o el pas actual.

## PowerPoint pas a pas

Obre una presentació `.ppt` (PowerPoint 97–2003) o `.pptx` sense contrasenya. La fletxa **→** mostra el pas següent i, quan s’acaben els passos, obre la diapositiva següent. La fletxa **←** desfà un pas i, des de l’inici, torna a l’últim pas de la diapositiva anterior. El comptador del professor indica la diapositiva i, quan té animacions compatibles, el pas. «Pas 0» és la vista inicial.

Els efectes automàtics de l’inici s’apliquen en entrar. Els efectes configurats amb l’anterior o després de l’anterior s’agrupen amb el mateix clic. El zoom, el desplaçament, el gir i les anotacions es mantenen entre passos. Cada diapositiva conserva els seus traços quan hi tornes. Les diapositives ocultes queden fora de la numeració.

El lector [Web-PPT](https://github.com/unStone/web-ppt) s’executa en un procés local en segon pla. Es dibuixa el resultat de cada clic, incloses les entrades, les sortides i les revelacions per paràgraf compatibles. L’alumnat rep una imatge comprimida de cada pas compartit, amb la mateixa despesa de trànsit que un canvi de pàgina de mida equivalent. El fitxer, les notes del presentador i els comentaris no s’envien.

Els moviments es representen pel seu resultat final quan és possible. No es reprodueixen les transicions contínues, l’àudio, els vídeos ni els clics sobre objectes interactius. Les fonts, les llistes i els efectes complexos poden variar, sobretot en presentacions antigues. Si hi ha respostes ocultes, revisa els passos abans de fer la classe.

## Documents de Word

Quan el professor tria un `.doc` (Word 97–2003) o un `.docx`, THOSBOARD carrega el lector [Reamkit](https://github.com/alex-krassavin/reamkit) i les tipografies Carlito i Tinos des de la mateixa aplicació. Un procés en segon pla prepara tot el document com a PDF temporal en memòria. PDF.js dibuixa només la pàgina seleccionada. Ni el Word original ni el PDF temporal s’envien a Firebase o a l’alumnat.

La conversió pot canviar les fonts, els salts de pàgina i la disposició de taules, fórmules i objectes complexos. S’ometen els comentaris de revisió. Si el document conté text ocult o si cal conservar la maquetació exacta, revisa’l i exporta’l a PDF des de Word abans de compartir-lo. Les anotacions de la pissarra es conserven per pàgina durant la presentació i no modifiquen l’original.

El lector admet documents de Word sense contrasenya de fins a 128 MiB. Per als `.docx`, Reamkit també limita cada entrada descomprimida a 256 MiB i el conjunt descomprimit a 512 MiB. La memòria disponible pot ser més restrictiva. Aquests límits no afecten els PDF oberts directament.

## Descoberta en mode WebRTC

Trystero 0.27.0 usa relés públics de Nostr per descobrir els participants. L’alumnat entra en mode passiu i els professors anuncien la sessió. El codi és el nom del grup de descoberta i té 1.000.000 de valors possibles. Qualsevol persona que el conegui o l’endevini pot intentar connectar-se o interferir en la descoberta.

Quan troba el primer professor, l’alumne espera dos segons per detectar possibles coincidències abans de seguir-lo. Si l’aplicació detecta una coincidència, atura la visualització i el professor pot generar un altre codi sense reobrir el PDF. La detecció depèn de les connexions que s’estableixin i pot arribar tard. En reconnectar, l’alumne conserva la identitat de Trystero que havia seleccionat. El codi per si sol no acredita la identitat del professor.

## Pàgines i capacitat

El professor controla el zoom, el desplaçament i el gir de la pàgina per a tota l’aula. L’alumnat segueix el mateix detall amb un ajust a la seva pantalla. Els gestos envien només els ajustos de vista sobre la imatge que ja s’ha compartit.

Es reutilitza el PDF.js de THOSPDF. La lectura es fa localment per blocs, sense límit fix de mida del fitxer. El cost depèn de la memòria disponible i de la complexitat del document. El PDF original queda al dispositiu del professor. Només s’envia la pàgina renderitzada i comprimida, amb un màxim d’1 MiB per imatge. Els receptors poden desar o capturar la pàgina que veuen.

Una aula de 30 alumnes és la referència per a les proves de rendiment. Es poden connectar més alumnes i la capacitat efectiva depèn del dispositiu, de la xarxa i de la quota de Firebase. La capacitat i la latència requereixen una prova amb l’aula. En mode WebRTC el trànsit de pàgina és directe i l’aïllament de clients, les VLAN o el bloqueig dels relés poden impedir la connexió.

## Compilació

El transport i els lectors de Word i PowerPoint ja estan inclosos per servir el repositori com a web estàtica amb HTTPS o localhost. Per reconstruir-los, executa `npm ci` i `npm run build` dins de `thosboard/`. Per reconstruir un sol lector i les seves llicències, executa `npm run build:word` o `npm run build:pptx`.

Amb `npm test` pots provar documents de mostra, la paginació, el dibuix amb PDF.js, els passos de PowerPoint en ambdues direccions, la compressió i la cancel·lació en Node, sense navegador ni connexió a Firebase.

Per incloure les dues proves de formats binaris, defineix la variable d’entorn `THOSBOARD_OFFICE97` amb la ruta d’una carpeta amb aquestes mostres desades en format Office 97–2003.

- `prova.doc` amb «Prova DOC», un salt de pàgina i «Energia».
- `prova.ppt` amb dues diapositives en blanc, cadascuna amb un quadre de text d’una línia amb el color del tema sobre fons blanc. Afegeix a la primera un segon quadre més avall amb una línia de resposta i l’efecte «Aparèixer» en fer clic.

## Connexió per defecte amb Firebase

L’adreça habitual de THOSBOARD fa servir Realtime Database amb HTTPS i peticions amb espera. Necessita Firebase Authentication amb el proveïdor anònim activat i les regles de `database.rules.json`. En un projecte amb altres dades cal integrar el bloc `thosboard` amb les regles existents. Per fer una prova comparativa amb WebRTC, obre `?transport=webrtc` tant al professor com a l’alumnat.

El codi de sis xifres dona accés de lectura a la sala a qui el conegui o l’endevini. Només qui crea la sala pot publicar-ne les pàgines, la vista i els traços. El servidor conserva només la imatge actual de cada sala. En sortir o en detectar la desconnexió del professor, Firebase elimina la sala. Mentre la pestanya del professor està oberta i connectada, renova cada cinc minuts la reserva del codi per tres hores. Si el professor perd la connexió i la sala s’elimina, ha de crear-ne una de nova.

### Neteja diària de sales

La tasca GitHub Actions «THOSBOARD · Neteja de sales» comprova cada dia a les 03.23 UTC si hi ha sales caducades des de fa almenys quinze minuts. Només actua sobre `thosboard/rooms`. Abans d’esborrar cada sala comprova que encara està caducada i condiciona l’esborrat a que Firebase conservi la mateixa versió.

Per activar-la, configura Workload Identity Federation al projecte de THOSBOARD. Restringeix el proveïdor a `dep-tecno/THOSAPPS`, `refs/heads/main` i el fitxer `.github/workflows/thosboard-cleanup.yml`. Autoritza aquesta identitat de GitHub a fer servir un compte de servei dedicat amb accés d’escriptura a Realtime Database només al projecte de THOSBOARD. Al repositori, crea les variables `THOSBOARD_WIF_PROVIDER` (nom complet del proveïdor) i `THOSBOARD_CLEANUP_SERVICE_ACCOUNT` (correu del compte de servei). Ambdues són necessàries perquè s’executi la tasca.

A GitHub Actions, usa «Run workflow» amb `dry_run` activat per veure el recompte abans d’executar una neteja real. GitHub pot desactivar els horaris dels repositoris públics després de 60 dies sense activitat.
