const pptxgen = require('pptxgenjs');
const pptx = new pptxgen(); pptx.layout='LAYOUT_WIDE';
let s=pptx.addSlide(); s.background={color:'FFF9EC'}; s.addShape(pptx.ShapeType.arc,{x:1,y:1,w:2,h:1,adjustPoint:0.25,rotate:180,fill:{color:'FDE68A',transparency:35},line:{color:'FDE68A',transparency:100}}); s.addText('arc',{x:1,y:2,w:3,h:1});
(async()=>{await pptx.writeFile({fileName:'E:/HumanSealDemo/outputs/ppt_optimize/test_arc.pptx'});})();
