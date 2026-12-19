'use strict';
// node THOSRedTAPE/tests/publicar.cjs --publica
// Prova el commit local abans de publicar-lo, sense preparar ni confirmar fitxers.
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const cwd=path.resolve(__dirname,'../..');
function git(...args){return execFileSync('git',args,{cwd,encoding:'utf8'}).trim();}
function checkTree(){
  if(git('branch','--show-current')!=='main'||git('status','--porcelain','--','THOSRedTAPE'))
    throw Error('Cal provar la carpeta THOSRedTAPE del commit de main, sense canvis locals pendents a la carpeta.');
  const head=git('rev-parse','HEAD');
  const files=git('diff','--name-only','--no-renames','origin/main..HEAD').split('\n').filter(Boolean);
  if(!files.length||files.some(name=>!name.startsWith('THOSRedTAPE/')))
    throw Error('No hi ha una revisió exclusiva de THOSRedTAPE per publicar.');
  return head;
}
const head=checkTree();
execFileSync(process.execPath,[path.join(__dirname,'verificar.cjs')],{cwd,stdio:'inherit'});
if(head!==checkTree())throw Error('El commit ha canviat durant les proves.');
if(process.argv.includes('--publica')){
  execFileSync('git',['push','origin',head+':refs/heads/main'],{cwd,stdio:'inherit'});
}else console.log('Revisió verificada sense publicar',head);
