const names=['HomeOutlined','ShoppingOutlined','CarOutlined','MobileOutlined','BankOutlined','CheckCircleOutlined','PlusOutlined','PlusCircleOutlined','MinusCircleOutlined','EditOutlined','PercentageOutlined','DeleteOutlined','SaveOutlined','PrinterOutlined','ClockCircleOutlined','BellOutlined','CheckOutlined','TeamOutlined','InfoCircleFilled','CheckCircleFilled','ExclamationCircleFilled','RightOutlined','SearchOutlined','UserAddOutlined','DollarCircleOutlined','LoadingOutlined','ShoppingCartOutlined','IdcardOutlined'];
const out={};
function ser(n){ if(n.tag==='defs') return ''; const a=Object.entries(n.attrs||{}).map(([k,v])=>`${k}="${v}"`).join(' '); return `<${n.tag} ${a}>${(n.children||[]).map(ser).join('')}</${n.tag}>`;}
for(const n of names){ const m=require('./icons/package/lib/asn/'+n+'.js').default; const ic=typeof m.icon==='function'?m.icon('currentColor','#fff'):m.icon; out[n]=`<svg viewBox="${ic.attrs.viewBox}" fill="currentColor">${(ic.children||[]).map(ser).join('')}</svg>`;}
require('fs').writeFileSync('icons.js','window.ICONS='+JSON.stringify(out)+';');
console.log(Object.keys(out).length);
