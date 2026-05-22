const pptxgen = require('pptxgenjs');
const pptx = new pptxgen();
pptx.layout='LAYOUT_WIDE';
let s=pptx.addSlide(); s.addText('hello',{x:1,y:1,w:3,h:1});
(async()=>{await pptx.writeFile({fileName:'E:/HumanSealDemo/outputs/ppt_optimize/test.pptx'});})();
