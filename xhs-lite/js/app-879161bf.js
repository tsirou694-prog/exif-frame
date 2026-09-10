/* Exif Frame Lite: two whitespace layouts, entirely local. */
(function () {
  'use strict';

  var THEMES = { white:{bg:'#fff',text:'#111',sub:'#6e6e6e',accent:'#111'}, black:{bg:'#000',text:'#eeeae2',sub:'#929292',accent:'#c8a96e'} };
  var BRAND_STYLES = {
    canon:{color:'#c41010',weight:600,logoMode:'mono'}, nikon:{color:'#111',weight:700,logoMode:'original'},
    sony:{color:'#444',weight:300,logoMode:'mono'}, fujifilm:{color:'#b00016',weight:700,logoMode:'accent'},
    pentax:{color:'#2a6a2a',weight:700,logoMode:'mono'}, apple:{color:'#444',weight:300,logoMode:'mono'},
    ricoh:{color:'#c04010',weight:700,logoMode:'mono'},
    xiaomi:{color:'#c44d00',weight:700,logoMode:'mono'}, redmi:{color:'#c44d00',weight:700,logoMode:'mono'},
    huawei:{color:'#a00822',weight:700,logoMode:'mono'}, honor:{color:'#333',weight:700,logoMode:'mono'},
    oppo:{color:'#147a42',weight:700,logoMode:'mono'}, vivo:{color:'#324184',weight:700,logoMode:'mono'},
    iqoo:{color:'#b47700',weight:700,logoMode:'mono'}, oneplus:{color:'#c00410',weight:700,logoMode:'mono'},
    realme:{color:'#9a7600',weight:700,logoMode:'mono'}, samsung:{color:'#1428a0',weight:700,logoMode:'mono'},
    google:{color:'#2864c7',weight:500,logoMode:'mono'}, motorola:{color:'#21558c',weight:700,logoMode:'mono'}
  };
  var S = { img:null, origImg:null, exif:{}, filename:'', style:'gallery', theme:'white',
    fields:{camera:true,lens:true,params:true,focal:true,date:true}, barSize:18, fontSize:100, quality:92, signature:'' };
  var CROP = { ratio:'free',scale:1,dW:0,dH:0,bx:0,by:0,bw:0,bh:0,mode:null,sx:0,sy:0,sbx:0,sby:0,sbw:0,sbh:0 };
  var MAX_SIDE = 32767, MAX_AREA = 268435456;
  var FONT = 'ui-monospace,"Cascadia Code","Source Code Pro",Menlo,Consolas,monospace';
  var $ = function (id) { return document.getElementById(id); };
  var output = $('out-canvas');
  function updateViewport(){document.documentElement.style.setProperty('--app-height', (window.visualViewport?window.visualViewport.height:window.innerHeight)+'px');}
  updateViewport();window.addEventListener('resize',updateViewport);
  if(window.visualViewport)window.visualViewport.addEventListener('resize',updateViewport);

  function fontStr(size, weight) { return (weight || 400) + ' ' + Math.max(4, Math.round(size)) + 'px ' + FONT; }
  function setNotice(message, kind) { var el=$('notice'); el.textContent=message || ''; el.className='notice' + (kind ? ' '+kind : ''); }
  function isPermissionDenied(error) {
    var value = String(error && (error.errMsg || error.message || error.errCode || error) || '');
    return /permission\s+denied|权限(?:被)?拒绝|not\s+authorized|unauthori[sz]ed/i.test(value);
  }
  function permissionFailureNotice() {
    var ua = String(typeof navigator !== 'undefined' && navigator.userAgent || '');
    if (/iPhone|iPad|iPod/i.test(ua)) return '小红书没有照片权限，请到“设置”→“小红书”→“照片”中选择“完全访问”或“添加照片”，返回后再次点击保存。';
    if (/Android/i.test(ua)) return '小红书没有照片权限，请到“设置”→“应用”→“小红书”→“权限”→“照片和视频/存储”中选择“允许”，返回后再次点击保存。';
    return '小红书没有照片权限，请在系统设置中为小红书开启照片访问权限，返回后再次点击保存。';
  }
  function exportFailureNotice(error) {
    if (isPermissionDenied(error)) return permissionFailureNotice();
    var value = String(error && (error.errMsg || error.message || error) || '');
    if (/请在小红书小工具中保存到相册/.test(value)) return '请在小红书小工具中保存到相册。';
    if (/writeTempFile|临时文件|写文件/i.test(value)) return '图片准备失败，请稍后再次点击保存。';
    if (/saveImageToPhotosAlbum/i.test(value)) return '保存到相册失败，请稍后再次点击保存。';
    if (/cancel|取消/i.test(value)) return '已取消保存，可再次点击保存。';
    return '保存失败，请稍后再次点击保存。';
  }
  var BRAND_RULES = [
    ['pentax',/\bpentax\b/i],['redmi',/\bredmi\b/i],['iqoo',/\biqoo\b/i],['oneplus',/\bone\s*plus\b/i],['realme',/\brealme\b/i],
    ['xiaomi',/\bxiaomi\b|\bmi\s*phone\b/i],['huawei',/\bhuawei\b/i],['honor',/\bhonor\b/i],['oppo',/\boppo\b/i],['vivo',/\bvivo\b/i],
    ['samsung',/\bsamsung\b/i],['motorola',/\bmotorola\b/i],['google',/\bgoogle\b|\bpixel\b/i],['apple',/\bapple\b|\biphone\b|\bipad\b|\bipod\b/i],
    ['fujifilm',/\bfujifilm\b|\bfuji\s+photo\s+film\b/i],['nikon',/\bnikon\b/i],['canon',/\bcanon\b/i],['sony',/\bsony\b/i],['ricoh',/\bricoh\b/i],
    ['leica',/\bleica\b/i],['hasselblad',/\bhasselblad\b/i],['olympus',/\bolympus\b|\bom\s*system\b/i],['panasonic',/\bpanasonic\b/i],['dji',/\bdji\b/i],['sigma',/\bsigma\b/i],['zeiss',/\bzeiss\b/i],['gopro',/\bgopro\b/i]
  ];
  var BRAND_LABELS = {fujifilm:'FUJIFILM',oneplus:'OnePlus',iqoo:'iQOO'};
  var BRAND_PREFIXES = {
    canon:/^(?:canon)\s+/i,nikon:/^(?:nikon(?:\s+corporation)?)\s+/i,sony:/^(?:sony)\s+/i,
    fujifilm:/^(?:fujifilm(?:\s+corporation)?|fuji\s+photo\s+film\s+co\.,?\s*ltd\.?)\s+/i,
    pentax:/^(?:pentax)\s+/i,apple:/^(?:apple(?:\s+(?:inc|computer)(?:\s+inc\.?)?)?)\s+/i,
    ricoh:/^(?:ricoh(?:\s+(?:imaging(?:\s+company)?|company))?(?:,?\s*ltd\.?)?)\s+/i,
    xiaomi:/^(?:xiaomi|mi\s+phone)\s+/i,redmi:/^(?:redmi)\s+/i,huawei:/^(?:huawei)\s+/i,honor:/^(?:honor)\s+/i,
    oppo:/^(?:oppo)\s+/i,vivo:/^(?:vivo)\s+/i,iqoo:/^(?:iqoo)\s+/i,oneplus:/^(?:one\s*plus)\s+/i,
    realme:/^(?:realme)\s+/i,samsung:/^(?:samsung(?:\s+electronics)?)\s+/i,google:/^(?:google)\s+/i,
    motorola:/^(?:motorola(?:\s+mobility)?)\s+/i
  };
  function brandKeyFor(make,model) {
    var makeText=String(make || '').trim(),modelText=String(model || '').trim(),i,key;
    if (/\bpentax\b/i.test(modelText)) return 'pentax';
    for (i=0;i<4;i++){key=['redmi','iqoo','oneplus','realme'][i];if(new RegExp('\\b'+(key==='oneplus'?'one\\s*plus':key)+'\\b','i').test(modelText))return key;}
    if (/\biphone\b|\bipad\b|\bipod\b/i.test(modelText)) return 'apple';
    if (/\bpixel\b/i.test(modelText)) return 'google';
    for(i=0;i<BRAND_RULES.length;i++)if(BRAND_RULES[i][1].test(makeText))return BRAND_RULES[i][0];
    for(i=0;i<BRAND_RULES.length;i++)if(BRAND_RULES[i][1].test(modelText))return BRAND_RULES[i][0];
    return '';
  }
  function cleanCameraModel(model,key) {
    var value=String(model || '').trim(),prefix=BRAND_PREFIXES[key];
    var parent=key==='redmi'?'xiaomi':key==='iqoo'?'vivo':(key==='oneplus'||key==='realme')?'oppo':'';
    if(parent)value=value.replace(BRAND_PREFIXES[parent],'').trim();
    while(prefix && prefix.test(value))value=value.replace(prefix,'').trim();
    if(key==='ricoh')value=value.replace(/^(?:imaging\s+company|company)(?:,?\s*ltd\.?)?\s+/i,'').trim();
    return value;
  }
  function cameraLabel(make,model) {
    var makeText=String(make || '').trim(),modelText=String(model || '').trim(),key=brandKeyFor(makeText,modelText),label;
    if(key){label=BRAND_LABELS[key] || key.toUpperCase();modelText=cleanCameraModel(modelText,key);return label+(modelText?' '+modelText:'');}
    if(makeText&&modelText)return modelText.toLowerCase().indexOf(makeText.toLowerCase())===0?modelText:makeText+' '+modelText;
    return makeText||modelText||'';
  }
  function cameraParts(value) {
    var input=String(value || '').trim(),key,parts;
    if(!input)return {brand:'',model:'',text:''};
    key=brandKeyFor('',input);
    if(key)return {brand:BRAND_LABELS[key] || key.toUpperCase(),model:key==='redmi'?input.replace(BRAND_PREFIXES.xiaomi || /$^/,'').trim():cleanCameraModel(input,key),text:input};
    parts=input.split(/\s+/).filter(Boolean);return {brand:parts.shift() || '',model:parts.join(' '),text:input};
  }
  function getBrandStyle(camera) {
    var lower=String(camera || '').toLowerCase(),resolvedKey=brandKeyFor('',camera),key,parts=cameraParts(camera),inferred=String(parts.brand || '').toLowerCase();
    for (key in BRAND_STYLES) if (resolvedKey ? key===resolvedKey : lower.indexOf(key)===0 || inferred===key) {
      var style=BRAND_STYLES[key], out={key:key,color:style.color,weight:style.weight,logoMode:style.logoMode};
      if (S.theme==='white' && key!=='fujifilm' && key!=='nikon') out.color='#222';
      if (S.theme==='black' && key!=='fujifilm' && key!=='nikon') out.color='#fff';
      out.logoColor = key==='fujifilm' ? (S.theme==='black'?'#ffffff':'#111111') : (S.theme==='black'?'#ffffff':'#111111');
      return out;
    }
    return null;
  }
  function brandFont(style,size) { return fontStr(size, style ? style.weight : 700); }
  function drawText(ctx,text,x,y,maxWidth) { ctx.fillText(String(text || ''),x,y,Math.max(1,maxWidth)); }
  function fitSideText(ctx,text,size,weight,maxWidth) {
    var value=String(text || '').trim(); if (!value) return {size:size,lines:[]};
    var min=Math.max(4,size*.5), current=size; ctx.font=fontStr(current,weight);
    while (current>min && ctx.measureText(value).width>maxWidth) { current=Math.max(min,current*.88); ctx.font=fontStr(current,weight); }
    if (ctx.measureText(value).width<=maxWidth) return {size:current,lines:[value]};
    var chars=Array.from(value), lines=[], line='';
    chars.forEach(function (ch) { var candidate=line+ch; if(line && ctx.measureText(candidate).width>maxWidth){lines.push(line);line=ch;}else line=candidate; });
    if(line) lines.push(line); return {size:current,lines:lines};
  }
  function safeSize(w,h) {
    if (!w || !h || w>MAX_SIDE || h>MAX_SIDE || w*h>MAX_AREA) throw new Error('图片或留白超出设备画布上限（'+w+'×'+h+'），请换用较小图片');
  }

  function _render() {
    if (!S.img) return false;
    var W=S.img.naturalWidth,H=S.img.naturalHeight, short=Math.min(W,H), B=short*.028*(S.fontSize/100), barR=S.barSize/100, pad=Math.round(short*.03);
    var CW=W,TH=H,imgX=0,imgY=0;
    if (S.style==='gallery') { var galleryPad=Math.round(W*.035),space=Math.max(Math.round(W*.36*(barR/.18)),Math.round(B*8)); CW=W+galleryPad*2;TH=H+space*2;imgX=galleryPad;imgY=space; }
    else { var sidePad=Math.max(1,Math.round(short*.03)),gap=Math.max(1,Math.round(short*.012)),sideW=Math.max(Math.round(short*.28),Math.round(short*(.28+barR*1.55))); CW=sidePad+W+gap+sideW+sidePad;TH=H+sidePad*2;imgX=sidePad;imgY=sidePad; }
    try { safeSize(CW,TH); output.width=CW;output.height=TH; } catch (err) { setNotice(err.message,'error'); return false; }
    var ctx=output.getContext('2d'),th=THEMES[S.theme]; if(!ctx){setNotice('当前设备不支持 Canvas 图片渲染','error');return false;} ctx.clearRect(0,0,CW,TH);ctx.fillStyle=th.bg;ctx.fillRect(0,0,CW,TH);ctx.drawImage(S.img,imgX,imgY,W,H);
    if (S.style==='gallery') drawGallery(ctx,W,H,CW,TH,th,S.exif,S.fields,B); else drawSide(ctx,W,H,CW,TH,th,S.exif,S.fields,B,short);
    $('stageEmpty').style.display='none'; $('canvasWrap').className='canvas-wrap show'; return true;
  }

  function drawGallery(ctx,W,H,CW,TH,th,e,f,B) {
    var pad=Math.round(W*.035),space=(TH-H)/2,cx=CW/2,topY=space,bottomY=space+H,style=f.camera&&e.camera?getBrandStyle(e.camera):null,camera=cameraParts(e.camera),gap=B*.28;
    ctx.strokeStyle=th.text;ctx.lineWidth=Math.max(1,W*.0025);ctx.strokeRect(pad,topY,W,H);ctx.textAlign='center';ctx.textBaseline='middle';
    var logoH=style&&style.key==='nikon'?B*2.5:(style&&style.key==='apple'?B*1.8:B*1.4),modelSize=B*1.25,lensSize=B,stack=logoH+(camera.model?modelSize:0)+(f.lens&&e.lens?lensSize:0)+gap*2,cursor=topY/2-stack/2;
    if(f.camera&&e.camera){var logoW=drawBrandLogo(ctx,style,cx,cursor+logoH/2,logoH,'center');if(!logoW){ctx.font=brandFont(style,logoH);ctx.fillStyle=style?style.color:th.text;ctx.fillText(camera.brand.toUpperCase(),cx,cursor+logoH/2);}cursor+=logoH+gap;}
    if(f.camera&&camera.model){ctx.font=fontStr(modelSize,400);ctx.fillStyle=th.text;drawText(ctx,camera.model,cx,cursor+modelSize/2,W);cursor+=modelSize+gap;}
    if(f.lens&&e.lens){ctx.font=fontStr(lensSize,300);ctx.fillStyle=th.sub;drawText(ctx,e.lens,cx,cursor+lensSize/2,W);}
    var cols=[];if(f.focal&&e.focal)cols.push({val:e.focal.replace(/mm$/,''),unit:'mm'});if(f.params&&e.aperture)cols.push({val:e.aperture.replace(/^f\//,''),unit:'f/'});if(f.params&&e.shutter)cols.push({val:e.shutter.replace(/s$/,''),unit:'s'});if(f.params&&e.iso)cols.push({val:String(e.iso).replace(/^ISO\s*/i,''),unit:'ISO'});
    if(cols.length){var groupW=W*.6,colW=groupW/cols.length,groupX=pad+(W-groupW)/2,innerW=colW-B*.35,baseVal=B*1.3,baseUnit=B,scale=1,i;
      ctx.font=fontStr(baseVal,400);for(i=0;i<cols.length;i++)scale=Math.min(scale,innerW/Math.max(1,ctx.measureText(cols[i].val).width));var valSize=baseVal*scale,unitSize=baseUnit*scale,rowGap=Math.max(B*.18,(valSize+unitSize)*.12),blockH=valSize+unitSize+rowGap,valY=bottomY+space/2-blockH/2+valSize/2,unitY=valY+valSize/2+rowGap+unitSize/2;
      for(i=0;i<cols.length;i++){var x=groupX+colW*i+colW/2;if(i){ctx.strokeStyle=th.sub;ctx.globalAlpha=.35;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(groupX+colW*i,bottomY+space*.48);ctx.lineTo(groupX+colW*i,bottomY+space*.48+B*1.1);ctx.stroke();ctx.globalAlpha=1;}ctx.font=fontStr(valSize,400);ctx.fillStyle=th.text;ctx.fillText(cols[i].val,x,valY,innerW);ctx.font=fontStr(unitSize,300);ctx.fillStyle=th.sub;ctx.fillText(cols[i].unit,x,unitY,innerW);}
    }
    if(f.date&&e.date){ctx.font=fontStr(B*.62,300);ctx.fillStyle=th.sub;ctx.textAlign='right';ctx.fillText(e.date,CW-pad,TH-space*.18);}if(S.signature.trim()){ctx.font=fontStr(B*.72,300);ctx.fillStyle=th.sub;ctx.textAlign='left';drawText(ctx,S.signature.trim(),pad,TH-space*.18,W*.65);}
  }

  function drawSide(ctx,W,H,CW,TH,th,e,f,B,short) {
    var pad=Math.max(1,Math.round(short*.03)),gap=Math.max(1,Math.round(short*.012)),sideX=pad+W+gap,sideW=CW-sideX-pad,innerPad=Math.max(B*.48,sideW*.085),maxWidth=Math.max(1,sideW-innerPad*2),style=f.camera&&e.camera?getBrandStyle(e.camera):null,camera=cameraParts(e.camera),blocks=[];
    function addText(text,size,weight,color,after){var fitted=fitSideText(ctx,text,size,weight,maxWidth);if(fitted.lines.length)blocks.push({kind:'text',lines:fitted.lines,size:fitted.size,weight:weight,color:color,gapAfter:after===undefined?B*.28:after});}
    if(f.camera&&e.camera){var logoH=B*(style&&style.key==='nikon'?2.15:1.45),logoW=measureBrandLogo(style,logoH);if(logoW>maxWidth)logoH*=maxWidth/logoW;var fallback=fitSideText(ctx,camera.brand.toUpperCase(),logoH,style?style.weight:700,maxWidth);blocks.push({kind:'logo',style:style,text:camera.brand.toUpperCase(),height:Math.max(logoH,fallback.lines.length*fallback.size*1.22),logoHeight:logoH,fallback:fallback,fallbackWeight:style?style.weight:700,gapAfter:B*.34});if(camera.model)addText(camera.model,B*.88,400,th.text,B*.3);}
    if(f.lens&&e.lens)addText(e.lens,B*.64,300,th.sub,B*.34);var params=[];if(f.focal&&e.focal)params.push(e.focal);if(f.params&&e.aperture)params.push(e.aperture);if(f.params&&e.shutter)params.push(e.shutter);if(f.params&&e.iso)params.push(e.iso);if(params.length)addText(params.join('  '),B*.68,400,th.text,B*.34);if(f.date&&(e.date||e.time))addText([e.date,e.time].filter(Boolean).join('  '),B*.65,300,th.sub,B*.3);if(S.signature.trim())addText(S.signature.trim(),B*.62,300,th.accent,0);
    ctx.fillStyle=th.bg;ctx.fillRect(sideX,pad,sideW,H);if(!blocks.length)return;var total=0,i;for(i=0;i<blocks.length;i++)total+=(blocks[i].kind==='logo'?blocks[i].height:blocks[i].lines.length*blocks[i].size*1.22)+(i<blocks.length-1?blocks[i].gapAfter:0);var scale=Math.min(1,H*.82/Math.max(1,total)),cursor=pad+(H-total*scale)/2,center=sideX+sideW/2;
    blocks.forEach(function(block,index){var h=(block.kind==='logo'?block.height:block.lines.length*block.size*1.22)*scale;if(block.kind==='logo'){var actual=drawBrandLogo(ctx,block.style,center,cursor+h/2,block.logoHeight*scale,'center');if(!actual){ctx.fillStyle=block.style?block.style.color:th.text;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=fontStr(block.fallback.size*scale,block.fallbackWeight);block.fallback.lines.forEach(function(line,n){ctx.fillText(line,center,cursor+block.fallback.size*scale*(n+.5)*1.22);});}}else{ctx.font=fontStr(block.size*scale,block.weight);ctx.fillStyle=block.color;ctx.textAlign='center';ctx.textBaseline='middle';block.lines.forEach(function(line,n){ctx.fillText(line,center,cursor+block.size*scale*(n+.5)*1.22);});}cursor+=h+(index<blocks.length-1?block.gapAfter*scale:0);});
  }

  function parseExif(file) { return exifr.parse(file).then(function (t) { t=t||{};var d={},make=String(t.Make||'').trim(),model=String(t.Model||'').trim();d.camera=cameraLabel(make,model);d.make=make;d.model=model;d.lens=String(t.LensModel||t.Lens||'').trim();if(t.ExposureTime){var et=Number(t.ExposureTime);d.shutter=et>=1?et+'s':'1/'+Math.round(1/et)+'s';}if(t.FNumber)d.aperture='f/'+Number(t.FNumber).toFixed(1).replace(/\.0$/,'');if(t.ISO)d.iso='ISO '+t.ISO;if(t.FocalLength){var fl=Number(t.FocalLength);d.focal=(fl%1===0?fl:parseFloat(fl.toFixed(1)))+'mm';}var date=t.DateTimeOriginal;if(date instanceof Date&&!isNaN(date.getTime())){d.date=date.getFullYear()+'/'+String(date.getMonth()+1).padStart(2,'0')+'/'+String(date.getDate()).padStart(2,'0');d.time=String(date.getHours()).padStart(2,'0')+':'+String(date.getMinutes()).padStart(2,'0');}else if(date){d.date=String(date).replace(/[: ]/g,'/').slice(0,10);}return d;}); }
  function renderExif(exif) { var rows=[['相机',exif.camera],['镜头',exif.lens],['快门',exif.shutter],['光圈',exif.aperture],['ISO',exif.iso],['焦距',exif.focal],['日期',exif.date],['时间',exif.time]].filter(function(row){return row[1];});$('exif').innerHTML=rows.length?rows.map(function(row){return '<div class="exif-row"><span>'+row[0]+'</span><span>'+String(row[1]).replace(/[<>]/g,'')+'</span></div>';}).join(''):'<div class="empty">未读取到 EXIF 信息</div>'; }

  var loadId=0;
  function handleFile(file) {
    if(!file)return;var valid=/^(image\/(jpeg|png))$/i.test(file.type)||/\.(jpe?g|png)$/i.test(file.name);if(!valid){setNotice('仅支持 JPG / PNG 图片，请重新选择','error');return;}var myLoad=++loadId;
    var url=URL.createObjectURL(file),img=new Image();setNotice('读取 EXIF · 渲染中…');img.onload=function(){URL.revokeObjectURL(url);if(myLoad!==loadId)return;S.img=img;S.origImg=img;S.filename=file.name.replace(/\.[^.]+$/,'');S.exif={};renderExif({});$('export').disabled=true;$('cropOpen').style.display='none';$('lamp').className='lamp ready';$('upload').className='upload has';$('uploadMark').textContent='✓';$('uploadName').textContent=file.name;$('uploadSub').textContent='点击重新选择';Promise.resolve(BRAND_LOGOS_READY).then(function(){if(myLoad!==loadId)return;return parseExif(file);}).then(function(exif){if(myLoad!==loadId)return;S.exif=exif||{};renderExif(S.exif);if(!_render())return;$('export').disabled=false;$('cropOpen').style.display='block';var hasExif=Object.keys(S.exif).some(function(key){return Boolean(S.exif[key]);});setNotice(hasExif?'图片已载入':'图片已载入 · 未读取到 EXIF',hasExif?'ok':'');},function(){if(myLoad===loadId&&_render()){$('export').disabled=false;$('cropOpen').style.display='block';setNotice('图片已载入 · 未读取到 EXIF','');}});};img.onerror=function(){URL.revokeObjectURL(url);if(myLoad===loadId)setNotice('图片加载失败，请尝试其他 JPG / PNG 文件','error');};img.src=url;
  }

  function doExport() {
    if(!S.origImg)return Promise.resolve(false);var btn=$('export'),previous=S.img;btn.disabled=true;btn.textContent='保存中…';setNotice('正在准备原分辨率图片…');var operation;
    try { S.img=S.origImg;if(!_render())throw new Error('图片尺寸无法生成，请换用较小图片');var data=output.toDataURL('image/jpeg',.92);if(!data||data==='data:,')throw new Error('图片导出失败，请换用较小图片');var miniTool=window.xhs&&window.xhs.miniTool;
      if(!miniTool || typeof miniTool.writeTempFile!=='function' || typeof miniTool.saveImageToPhotosAlbum!=='function')throw new Error('请在小红书小工具中保存到相册');
      operation=Promise.resolve(miniTool.writeTempFile({data:data})).then(function(result){if(!result||!result.filePath)throw new Error('临时文件写入失败');return miniTool.saveImageToPhotosAlbum({filePath:result.filePath});}).then(function(){setNotice('已保存到相册','ok');btn.textContent='✓ 已保存';return true;});
    } catch(err){setNotice(exportFailureNotice(err),'error');btn.textContent='保存失败';operation=Promise.resolve(false);}
    S.img=previous;_render();
    return operation.then(function(result){btn.disabled=false;if(result&&btn.textContent==='保存中…')btn.textContent='✓ 已保存';setTimeout(function(){btn.textContent='保存水印照片';},1600);return result;},function(err){setNotice(exportFailureNotice(err),'error');btn.textContent='保存失败';btn.disabled=false;setTimeout(function(){btn.textContent='保存水印照片';},1600);return false;});
  }

  function openCrop(){if(!S.img)return;$('cropModal').className='crop-modal open';setTimeout(function(){var stage=document.querySelector('.crop-stage'),cv=$('crop-canvas'),sc=Math.min((stage.clientWidth-30)/S.img.naturalWidth,(stage.clientHeight-30)/S.img.naturalHeight,1);CROP.scale=sc;CROP.dW=Math.max(1,Math.round(S.img.naturalWidth*sc));CROP.dH=Math.max(1,Math.round(S.img.naturalHeight*sc));cv.width=CROP.dW;cv.height=CROP.dH;resetCrop();drawCrop();},0);}
  function resetCrop(){CROP.bx=0;CROP.by=0;CROP.bw=CROP.dW;CROP.bh=CROP.dH;applyRatio();}
  function applyRatio(){if(CROP.ratio==='free'){CROP.bx=0;CROP.by=0;CROP.bw=CROP.dW;CROP.bh=CROP.dH;return;}var p=CROP.ratio.split(':'),rw=Number(p[0]),rh=Number(p[1]),bw=CROP.dW,bh=Math.round(bw*rh/rw);if(bh>CROP.dH){bh=CROP.dH;bw=Math.round(bh*rw/rh);}CROP.bx=Math.round((CROP.dW-bw)/2);CROP.by=Math.round((CROP.dH-bh)/2);CROP.bw=bw;CROP.bh=bh;}
  function clampCrop(){CROP.bw=Math.max(40,Math.min(CROP.bw,CROP.dW));CROP.bh=Math.max(40,Math.min(CROP.bh,CROP.dH));CROP.bx=Math.max(0,Math.min(CROP.bx,CROP.dW-CROP.bw));CROP.by=Math.max(0,Math.min(CROP.by,CROP.dH-CROP.bh));}
  function drawCrop(){var cv=$('crop-canvas'),ctx=cv.getContext('2d');ctx.drawImage(S.img,0,0,CROP.dW,CROP.dH);ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,CROP.dW,CROP.dH);ctx.clearRect(CROP.bx,CROP.by,CROP.bw,CROP.bh);ctx.drawImage(S.img,Math.round(CROP.bx/CROP.scale),Math.round(CROP.by/CROP.scale),Math.round(CROP.bw/CROP.scale),Math.round(CROP.bh/CROP.scale),CROP.bx,CROP.by,CROP.bw,CROP.bh);ctx.strokeStyle='#c8a96e';ctx.lineWidth=2;ctx.strokeRect(CROP.bx,CROP.by,CROP.bw,CROP.bh);}
  function cropPoint(event){var rect=$('crop-canvas').getBoundingClientRect(),src=event.touches?event.touches[0]:event;return{x:(src.clientX-rect.left)*CROP.dW/rect.width,y:(src.clientY-rect.top)*CROP.dH/rect.height};}
  function cropDown(event){var p=cropPoint(event),hit=24,mode=null;if(Math.abs(p.x-CROP.bx)<hit&&Math.abs(p.y-CROP.by)<hit)mode='tl';else if(Math.abs(p.x-CROP.bx-CROP.bw)<hit&&Math.abs(p.y-CROP.by)<hit)mode='tr';else if(Math.abs(p.x-CROP.bx)<hit&&Math.abs(p.y-CROP.by-CROP.bh)<hit)mode='bl';else if(Math.abs(p.x-CROP.bx-CROP.bw)<hit&&Math.abs(p.y-CROP.by-CROP.bh)<hit)mode='br';else if(p.x>=CROP.bx&&p.x<=CROP.bx+CROP.bw&&p.y>=CROP.by&&p.y<=CROP.by+CROP.bh)mode='move';if(!mode)return;event.preventDefault();CROP.mode=mode;CROP.sx=p.x;CROP.sy=p.y;CROP.sbx=CROP.bx;CROP.sby=CROP.by;CROP.sbw=CROP.bw;CROP.sbh=CROP.bh;}
  function cropMove(event){if(!CROP.mode)return;event.preventDefault();var p=cropPoint(event),dx=p.x-CROP.sx,dy=p.y-CROP.sy;if(CROP.mode==='move'){CROP.bx=CROP.sbx+dx;CROP.by=CROP.sby+dy;}else{var nx=CROP.sbx,ny=CROP.sby,nw=CROP.sbw,nh=CROP.sbh;if(CROP.mode.indexOf('l')>=0){nx+=dx;nw-=dx;}else nw+=dx;if(CROP.mode.indexOf('t')>=0){ny+=dy;nh-=dy;}else nh+=dy;if(CROP.ratio!=='free'){var q=CROP.ratio.split(':'),ar=Number(q[0])/Number(q[1]);if(Math.abs(dx)>=Math.abs(dy)){nh=Math.round(nw/ar);if(CROP.mode.indexOf('t')>=0)ny=CROP.sby+(CROP.sbh-nh);}else{nw=Math.round(nh*ar);if(CROP.mode.indexOf('l')>=0)nx=CROP.sbx+(CROP.sbw-nw);}}if(nw>40&&nh>40){CROP.bx=nx;CROP.by=ny;CROP.bw=nw;CROP.bh=nh;}}clampCrop();drawCrop();}
  function cropUp(){CROP.mode=null;}
  function confirmCrop(){var cv=document.createElement('canvas'),sc=CROP.scale;cv.width=Math.round(CROP.bw/sc);cv.height=Math.round(CROP.bh/sc);cv.getContext('2d').drawImage(S.img,Math.round(CROP.bx/sc),Math.round(CROP.by/sc),cv.width,cv.height,0,0,cv.width,cv.height);var img=new Image();img.onload=function(){S.img=img;S.origImg=img;_render();$('cropModal').className='crop-modal';};img.src=cv.toDataURL('image/jpeg',.98);}

  $('upload').addEventListener('click',function(){ $('file').click(); });$('change').addEventListener('click',function(){ $('file').click(); });$('file').addEventListener('change',function(){if(this.files[0])handleFile(this.files[0]);this.value='';});$('export').addEventListener('click',doExport);$('cropOpen').addEventListener('click',openCrop);$('cropClose').addEventListener('click',function(){$('cropModal').className='crop-modal';});$('cropConfirm').addEventListener('click',confirmCrop);$('cropReset').addEventListener('click',function(){CROP.ratio='free';document.querySelectorAll('.ratio').forEach(function(b){b.className='ratio'+(b.getAttribute('data-ratio')==='free'?' on':'');});resetCrop();drawCrop();});
  document.querySelectorAll('.ratio').forEach(function(btn){btn.addEventListener('click',function(){document.querySelectorAll('.ratio').forEach(function(b){b.className='ratio';});btn.className='ratio on';CROP.ratio=btn.getAttribute('data-ratio');applyRatio();drawCrop();});});
  document.querySelectorAll('.style').forEach(function(btn){btn.addEventListener('click',function(){document.querySelectorAll('.style').forEach(function(b){b.className='style';});btn.className='style on';S.style=btn.getAttribute('data-style');$('barLabel').textContent=S.style==='side'?'侧栏宽度':'留白高度';_render();});});
  document.querySelectorAll('.theme').forEach(function(btn){btn.addEventListener('click',function(){document.querySelectorAll('.theme').forEach(function(b){b.className='theme '+b.getAttribute('data-theme');});btn.className='theme '+btn.getAttribute('data-theme')+' on';S.theme=btn.getAttribute('data-theme');_render();});});
  document.querySelectorAll('.toggle').forEach(function(row){row.addEventListener('click',function(){var key=row.getAttribute('data-field');S.fields[key]=!S.fields[key];row.querySelector('.switch').className='switch'+(S.fields[key]?' on':'');_render();});});
  $('signature').addEventListener('input',function(){S.signature=this.value;_render();});$('barSize').addEventListener('input',function(){S.barSize=Number(this.value);$('barValue').textContent=this.value+'%';_render();});$('fontSize').addEventListener('input',function(){S.fontSize=Number(this.value);$('fontValue').textContent=this.value+'%';_render();});
  var cropCanvas=$('crop-canvas');cropCanvas.addEventListener('mousedown',cropDown);cropCanvas.addEventListener('mousemove',cropMove);cropCanvas.addEventListener('mouseup',cropUp);cropCanvas.addEventListener('mouseleave',cropUp);cropCanvas.addEventListener('touchstart',cropDown,{passive:false});cropCanvas.addEventListener('touchmove',cropMove,{passive:false});cropCanvas.addEventListener('touchend',cropUp);
}());
