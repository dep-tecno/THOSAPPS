# THOSAI · Intel·ligència artificial

[Obre el laboratori](https://tecno-apps.cat/thosai/) · [Tecno-Apps](https://tecno-apps.cat/)

Sis laboratoris en català per experimentar amb l’aprenentatge automàtic sense programar. El mode bàsic ofereix 26 passos amb preguntes i respostes raonades. El mode avançat permet modificar més paràmetres.

## Primera pràctica

1. Obre **Classificació de dades**. L’exemple de les llunes ja està entrenat. Tria un lloc del mapa i prediu el color abans de tocar-lo.
2. Compara els punts plens, que han servit per entrenar, amb els cercles buits, que serveixen per avaluar. Al tercer pas, una creu assenyala els errors de validació.
3. Anota els encerts. Augmenta les etiquetes equivocades al 30 % i prem **Entrena**. Com han canviat els dos percentatges?
4. Prem **Ho he entès?** a cada pas per comprovar el raonament.

## Laboratoris

| Laboratori | Experiment | Mètode |
| --- | --- | --- |
| Classificació de dades | Separar punts de colors | Regressió logística, veïns més propers i xarxa neuronal |
| Xarxes neuronals | Canviar capes, neurones i pesos | Retropropagació i descens del gradient amb moment |
| Reconeixement d’imatges | Descobrir si el color pesa més que la forma | Comparació amb patrons mitjans de color per zones |
| Predicció i regressió | Estimar el consum de calefacció | Mínims quadrats amb recta o paràbola |
| Aprenentatge per reforç | Guiar un robot fins a la bandera | Q-learning tabular |
| IA generativa | Explorar com influeixen el context i la temperatura | Model de n-grames amb recompte de continuacions |

## Ús i privacitat

Cada laboratori conserva el seu estat mentre la pàgina està oberta. El disquet desa el laboratori actiu en un fitxer JSON. La carpeta permet recuperar-lo. Desa la feina abans de recarregar o sortir.

Els càlculs es fan al navegador. No calen comptes ni claus d’API. La càmera és opcional i requereix permís del navegador. El fitxer desat pot contenir les imatges reduïdes. Evita fotografiar persones i revisa el contingut abans de compartir-lo.

## Integració

Aplicació estàtica sense compilació. El punt d’entrada és `thosai/index.html`. La portada del lloc utilitza `thosai/thosai-card.svg` i el favicon compartit és a l’arrel.
