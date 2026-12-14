(() => {
  // A4 landscape. Embed the local canvas so the learner's name uses the device's fonts.
  function asPdf(canvas) {
    const jpeg = Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.96).split(',')[1]), c=>c.charCodeAt(0));
    const chunks = [], offsets = [0];
    let size = 0;
    function write(chunk) {
      chunks.push(chunk);
      size += chunk.length; // PDF syntax is ASCII. The only binary chunk is the JPEG.
    }
    function object(id,body) {
      offsets[id] = size;
      write(id+' 0 obj\n'+body+'\nendobj\n');
    }
    write('%PDF-1.4\n');
    object(1,'<< /Type /Catalog /Pages 2 0 R >>');
    object(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
    object(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im 5 0 R >> >> /Contents 4 0 R >>');
    const paint='q 842 0 0 595 0 0 cm /Im Do Q\n';
    object(4,'<< /Length '+paint.length+' >>\nstream\n'+paint+'endstream');
    offsets[5]=size;
    write('5 0 obj\n<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n');
    write(jpeg);
    write('\nendstream\nendobj\n');
    const start=size;
    write('xref\n0 6\n0000000000 65535 f \n');
    for(const offset of offsets.slice(1))write(String(offset).padStart(10,'0')+' 00000 n \n');
    write('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
    return new Blob(chunks,{type:'application/pdf'});
  }

  window.robotDiploma = (book,total) => {
    const canvas=document.createElement('canvas');
    canvas.width=2526;
    canvas.height=1785;
    const c=canvas.getContext('2d');
    c.scale(3,3);
    const navy='#102b43', teal='#007968', gold='#df9d26', paper='#fffdf6';
    function rect(x,y,w,h,r,color){
      c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
    }
    function line(points,color,width=1){
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();
      for(const [x,y] of points)c.lineTo(x,y);
      c.stroke();
    }
    function text(value,x,y,size,color=navy,weight=600,max=680){
      c.textAlign='center';c.fillStyle=color;
      c.font=weight+' '+size+'px Arial, sans-serif';
      c.fillText(value,x,y,max);
    }
    rect(0,0,842,595,0,paper);
    c.strokeStyle=navy;c.lineWidth=6;c.strokeRect(17,17,808,561);
    c.strokeStyle=gold;c.lineWidth=1;c.strokeRect(28,28,786,539);
    for(const right of [false,true])for(const bottom of [false,true]){
      c.save();c.translate(right?842:0,bottom?595:0);c.scale(right?-1:1,bottom?-1:1);
      for(let i=0;i<3;i++){
        const d=43+i*11;
        line([[d,120],[d,85+i*11],[85+i*11,d],[155,d]],teal,1.5);
        rect(152,d-3,6,6,3,gold);rect(d-3,117,6,6,3,teal);
      }
      c.restore();
    }
    line([[421,57],[421,73]],navy,3);
    rect(416,51,10,10,5,gold);
    rect(385,79,72,17,6,teal);
    rect(391,68,60,39,12,navy);
    rect(400,76,42,19,8,paper);
    for(const x of [411,431])rect(x-4,81,8,8,4,teal);
    rect(414,100,14,3,1,gold);
    text('T H O S R O B O T',421,132,14,teal,700);
    text('Diploma de robòtica',421,194,44);
    text('En reconeixement a',421,240,17,teal,400);
    text(book.name,421,299,39,navy,700,670);
    line([[160,318],[682,318]],gold);
    if(book.group)text(book.group,421,344,16,teal,600,540);
    text('per haver superat les 100 missions de programació i robòtica.',421,385,19,navy,400);
    rect(135,413,572,74,14,'#e3f3ed');
    for(const [x,n,label] of [[230,total.done,'MISSIONS'],[421,window.robotModel.boards.length,'INSÍGNIES'],[612,total.stars+' / '+total.max,'ESTRELLES']]){
      text(String(n),x,450,26,teal,700,165);
      text(label,x,471,11);
    }
    for(const x of [325,517])line([[x,429],[x,471]],'#99c9be');
    text('Institut Thos i Codina   ·   tecno-apps.cat',421,535,14,navy,600,460);
    return asPdf(canvas);
  };
})();
