const dir='/tmp/mv2/fonts/ant-design-icons-svg-4.6.0/lib/asn/';
const names=['CalculatorOutlined','TableOutlined','FireOutlined','CarOutlined','GlobalOutlined','InboxOutlined','BarChartOutlined','PrinterOutlined','IdcardOutlined','ApartmentOutlined'];
const out={};
const r=n=>{const a=Object.entries(n.attrs||{}).filter(([k])=>k!=='focusable').map(([k,v])=>`${k}="${v}"`).join(' ');return `<${n.tag} ${a}>${(n.children||[]).map(r).join('')}</${n.tag}>`};
for(const n of names){const m=require(dir+n+'.js').default||require(dir+n+'.js');const ic=m.icon;const node=typeof ic==='function'?ic('currentColor','#fff'):ic;node.attrs={...node.attrs,fill:'currentColor'};out[n]=r(node);}
require('fs').writeFileSync('/tmp/mv2/icons2.js','window.IC2='+JSON.stringify(out)+';');
console.log(Object.keys(out));
