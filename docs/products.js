/* BIDAYAH catalog: the one place for names, prices, sizes and text.
   Every page (home, shop, 3D store, order book) reads this file.
   To add a piece: copy one line, give it a new k (photo prefix in g/), and add its photos.
   price is the selling price. Stock is set per size in the STORE REPORT, not here. */
window.BDY_PRODUCTS=[
 {k:'navy',name:'Contrast Brushed Hooded Jacket',cat:'Jackets',price:'₹1,490',col:'Navy & cream plaid',h:.98,v:5,d:4,m:1,sizes:['S','M','L','XL'],desc:'An oversized brushed-flannel shirt jacket in navy and cream plaid, with a soft grey jersey hood, chest pocket and dropped shoulders. Wear it open over a white tee.',care:'Brushed cotton blend flannel, jersey hood. Machine wash cold inside out, dry flat.'},
 {k:'ribbon',name:'Ribbon Hooded Lantern Sleeve Sweatshirt',cat:'Knitwear',price:'₹1,490',col:'Cream with black ribbon',h:.92,v:5,d:4,m:1,sizes:['S','M','L','XL'],desc:'A rib-knit zip hoodie in warm cream with black ribbon stripes down full lantern sleeves, a drawstring hood and deep pockets.',care:'Soft rib knit. Hand wash cold, dry flat, do not tumble dry.'},
 {k:'heart',name:'Jacquard V-Neck Drop Shoulder Sweater',cat:'Knitwear',price:'₹1,290',col:'Ivory with red hearts',h:.86,v:5,d:4,m:1,sizes:['S','M','L','XL'],desc:'An ivory pointelle sweater knitted with deep red jacquard hearts, a ribbed V-neck and slouchy balloon sleeves.',care:'Acrylic wool blend. Hand wash cold, reshape and dry flat.'},
 {k:'stripe',name:'Striped Hooded Drop Shoulder Top',cat:'Tops',price:'₹1,190',col:'Sky blue & cream stripe',h:.98,v:5,d:4,m:1,sizes:['S','M','L','XL'],desc:'A brushed knit hooded top in soft sky blue and cream stripes with a layered V-neck and an easy relaxed fit.',care:'Brushed cotton blend. Machine wash cold, dry flat.'},
 {k:'plaid',name:'Pocket Tapered Collar Shirt',cat:'Shirts',price:'₹1,390',col:'Red & cream plaid',h:.92,v:5,d:5,m:0,sizes:['S','M','L','XL'],desc:'A soft brushed flannel shirt in red and cream plaid with a chest pocket, button cuffs and a curved hem, cut loose through the body.',care:'Brushed cotton flannel. Machine wash cold, tumble dry low.'},
 {k:'crochet',name:'Crochet Tie-Front Cardigan Set',cat:'Sets',price:'₹2,490',col:'Wine red & vintage blue',h:1.62,v:5,d:4,m:0,sizes:['XS','S','M','L','XL'],desc:'A cropped wine-red pointelle crochet cardigan with a tie front and scalloped hem, styled with high-rise wide-leg washed denim.',care:'Cardigan: acrylic knit, hand wash cold. Jeans: cotton denim, machine wash cold inside out.'},
 {k:'kurta',name:'Mandarin Collar Long Kurta Set',cat:'Ethnic',price:'₹1,990',col:'Rust brown & ivory',h:1.5,v:6,d:6,m:0,sizes:['XS','S','M','L','XL'],desc:'A long rust-brown kurta with a mandarin collar, button placket and high side slits, paired with ivory wide palazzo pants.',care:'Cotton blend. Machine wash cold, iron on medium.'},
 {k:'dress',name:'Tie-Strap Smocked Tiered Maxi Dress',cat:'Dresses',price:'₹1,890',col:'Cornflower blue',h:1.62,v:5,d:4,m:0,sizes:['XS','S','M','L','XL'],desc:'A flowing cornflower-blue maxi dress with tie-bow straps, a smocked bodice and an asymmetric ruffle tier. Layer it over a white rib top.',care:'Lightweight crinkle chiffon with lining. Hand wash cold, hang to dry.'}
];
/* Body measurements in inches, used by the size guide */
window.BDY_SIZES={cols:['Size','Bust','Waist','Hip','UK'],rows:[
 ['XS','31-32','24-25','34-35','6'],
 ['S','33-34','26-27','36-37','8'],
 ['M','35-36','28-29','38-39','10'],
 ['L','37-39','30-32','40-42','12'],
 ['XL','40-42','33-35','43-45','14']]};
/* Swatch colours shown under each piece */
window.BDY_SWATCH={navy:['#1f3358','#e9e2d3'],ribbon:['#ece5d6','#1a1a1a'],heart:['#f1ebdf','#9e1b32'],stripe:['#9fb6d4','#ece5d6'],plaid:['#a8202c','#e9dcc6'],crochet:['#7e1622','#6f88a8'],kurta:['#8a3b22','#efe6d4'],dress:['#7ea6dd','#ffffff']};
