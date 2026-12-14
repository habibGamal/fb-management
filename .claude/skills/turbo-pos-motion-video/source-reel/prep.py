from PIL import Image
R='/tmp/mv2/refs/'; O='/tmp/mv2/shots/'
def save(im,name,w=1400):
    im=im.convert('RGB'); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS); im.save(O+name,quality=92); print(name,im.size)
a=Image.open(R+'05-cashier-order-screen.png').convert('RGB')
col=a.crop((1000,0,1001,250))
for x in range(1170,1720): a.paste(col,(x,0))
col=a.crop((600,250,601,410))
for x in range(640,1884): a.paste(col,(x,250))
g=a.crop((1880,420,1940,580))
a.paste(g,(1880,250))
save(a,'order.jpg')
save(Image.open(R+'06-save-and-send-to-kitchen.png'),'changes.jpg')
k=Image.open(R+'08-kds-ticket.png'); save(k.crop((1500,0,2880,830)),'kds.jpg',1100)
save(Image.open(R+'07-payment-modal.png'),'pay.jpg',1200)
save(Image.open(R+'09-today-report.png').crop((0,0,2200,1700)),'report.jpg')
save(Image.open(R+'10-hourly-sales-chart.png'),'chart.jpg')
save(Image.open(R+'01-badge-login.png'),'login.jpg',880)
save(Image.open(R+'03-orders-home-tabs-and-table-card.png'),'home.jpg')
