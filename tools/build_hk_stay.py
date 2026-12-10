"""Builds data/hk-stay.json (neighbourhoods, hotels, healthcare, routes, checklist). Run: python tools/build_hk_stay.py
Scores are JUDGEMENT marks (0-10), not measurements; null = unverified (left out of the weighted average)."""
import json
O = {}
O["verified"] = "2026-12-10"
O["hoodCriteria"] = [
 ["walk","Walkability and nearby activities","Caminar a pie y actividades cerca",15],
 ["transport","Public transport accessibility","Transporte público",15],
 ["history","History, culture and local atmosphere","Historia, cultura y ambiente",12],
 ["food","Local food, cafés and affordability","Comida local, cafés y precios",12],
 ["pushchair","Pushchair accessibility and family convenience","Cochecito y comodidad familiar",10],
 ["health","Healthcare accessibility","Acceso a atención médica",10],
 ["hotel","Hotel quality and accommodation value","Calidad y valor de los hoteles",10],
 ["beauty","Beauty, parks and waterfront","Belleza, parques y paseo marítimo",8],
 ["shopping","Shopping centres and indoor facilities","Centros comerciales y sitios con aire",5],
 ["airport","Airport accessibility","Acceso al aeropuerto",3]]
O["hotelCriteria"] = [
 ["sleep","Sleep quality and room comfort","Calidad del sueño y comodidad",18,"own"],
 ["hospitality","Hospitality and customer service","Hospitalidad y atención",12,"own"],
 ["transport","Public transport accessibility","Transporte público",12,"hood"],
 ["walk","Walkability and nearby entertainment","Caminar y entretenimiento cerca",12,"hood"],
 ["pool","Swimming pool and family facilities","Piscina e instalaciones familiares",10,"own"],
 ["food","Local food, cafés and supermarkets","Comida local, cafés y supermercados",10,"hood"],
 ["culture","History, culture and beauty of surroundings","Historia, cultura y belleza del entorno",8,"hood"],
 ["value","Value for money","Relación calidad-precio",7,"own"],
 ["health","Emergency healthcare accessibility","Urgencias cerca",6,"hood"],
 ["airport","Airport accessibility","Acceso al aeropuerto",5,"hood"]]
# presets: weights in hood criteria order
O["presets"] = {
 "overall":["Best overall neighbourhood","Mejor barrio en general",[15,15,12,12,10,10,10,8,5,3]],
 "aimee":["Best for Aimee and Sergio","Mejor para Aimee y Sergio",[10,18,3,10,16,14,8,3,6,12]],
 "diego":["Best for Diego and Leo","Mejor para Diego y Leo",[14,14,16,14,5,8,8,10,3,8]],
 "four":["Best for the four of us","Mejor para los cuatro",[12,14,10,12,14,12,10,6,5,5]],
 "culture":["Best for history and culture","Mejor para historia y cultura",[12,10,32,10,6,6,6,12,3,3]],
 "health":["Best for healthcare accessibility","Mejor para atención médica",[8,10,5,6,8,45,6,4,4,4]],
 "food":["Best for affordable food","Mejor para comida barata",[14,10,6,40,6,6,6,4,4,4]],
 "airport":["Best for airport convenience","Mejor para el aeropuerto",[6,10,3,6,6,6,6,3,4,50]],
 "min":["Best for minimal daily transport","Mejor para menos transporte diario",[30,25,8,8,8,6,5,5,3,2]]}
O["targets"] = [["central","Tai Kwun and Man Mo Temple (Central)","Tai Kwun y templo Man Mo (Central)"],["tst","Science Museum and the TST promenade","Museo de Ciencias y paseo de TST"],["tungchung","Ngong Ping 360 (Tung Chung)","Ngong Ping 360 (Tung Chung)"],["disney","Hong Kong Disneyland","Disneyland Hong Kong"],["mongkok","Mong Kok street markets","Mercados de Mong Kok"]]
def H(id,name,name_es,q,photo,sc,mins,ae,char,char_es,food,food_es,see,see_es,walk,walk_es,alone,alone_es,pros,pros_es,cons,cons_es):
    return dict(id=id,name=name,name_es=name_es,q=q,photo=photo,scores=dict(zip(["walk","transport","history","food","pushchair","health","hotel","beauty","shopping","airport"],sc)),mins=dict(zip(["central","tst","tungchung","disney","mongkok","airport"],mins)),ae=ae,char=char,char_es=char_es,food=food,food_es=food_es,see=see,see_es=see_es,walk=walk,walk_es=walk_es,alone=alone,alone_es=alone_es,pros=pros,pros_es=pros_es,cons=cons,cons_es=cons_es)
QEH=["Queen Elizabeth Hospital (Jordan)","public","24-hour A&E. The Hospital Authority expects A&E to move to the new Kai Tak Hospital in 2028 (press release 10 Apr 2026), so it should still be at Jordan during our 2027 stays: re-check in spring 2027.","verified"]
KWH=["Kwong Wah Hospital (Mong Kok)","public","24-hour A&E (new A&E opened 31 May 2023).","verified"]
ADV=["Hong Kong Adventist Hospital, Stubbs Road (Wan Chai district)","private","Private, listed with 24-hour A&E. Private fees apply: check the insurer first.","verified"]
QMH=["Queen Mary Hospital (Pok Fu Lam)","public","The only Hospital Authority A&E in the Hong Kong West cluster.","verified"]
PYN=["Pamela Youde Nethersole Eastern Hospital (Chai Wan)","public","24-hour A&E for the Eastern districts of Hong Kong Island.","verified"]
NLH=["North Lantau Hospital (Tung Chung)","public","24-hour A&E since Sept 2014 (government press release).","verified"]
SHA=["CUHK Medical Centre and Union Hospital (Sha Tin)","private","Both listed with 24-hour emergency medicine centres. Prince of Wales Hospital (public) is also in Sha Tin: check its A&E hours.","verified"]
YCH=["Yan Chai Hospital (Tsuen Wan)","public","Believed to have an A&E: NOT checked. Confirm on ha.org.hk before relying on it.","unverified"]
O["hoods"] = [
 H("tstE","Tsim Sha Tsui East","Tsim Sha Tsui Este","Tsim Sha Tsui East Hong Kong","hk-skyline",[6,6,4,6,7,7,8,8,7,6],[25,8,55,50,20,40],[QEH,KWH],
  "Modern harbourfront district with the promenade, big museums and wide, flat pavements. Quieter at night than Mong Kok.","Barrio moderno junto al puerto, con el paseo marítimo, grandes museos y aceras anchas y planas. Más tranquilo de noche que Mong Kok.",
  "Hotel restaurants and mall food courts; the cooked-food and street-food streets are 10-20 minutes away in Tsim Sha Tsui and Jordan.","Restaurantes de hoteles y zonas de comida de centros comerciales; la comida callejera está a 10-20 minutos en Tsim Sha Tsui y Jordan.",
  "Hong Kong Science Museum, Museum of History, Space Museum, the promenade and Avenue of Stars.","Museo de Ciencias, Museo de Historia, Museo del Espacio, el paseo marítimo y la Avenida de las Estrellas.",
  "Mostly flat, wide and covered links; good for a pushchair.","Casi todo plano, ancho y con pasos cubiertos; bueno para el cochecito.",
  "Calm and easy to read. Taxis are easy at the hotel door. Evenings are quiet, so food is mostly in hotels or a short taxi/MTR hop.","Tranquilo y fácil de entender. Hay taxis en la puerta. Las noches son tranquilas, así que se come en hoteles o a un salto de taxi/MTR.",
  ["Museums and promenade on foot","Flat pavements","Quiet at night"],["Museos y paseo a pie","Aceras planas","Tranquilo de noche"],["Few cheap local eateries right at the door","No MTR station directly under most hotels (check each hotel)"],["Pocos sitios baratos de comida local justo al lado","Pocos hoteles con MTR debajo (mirar cada uno)"]),
 H("tstC","Central Tsim Sha Tsui","Tsim Sha Tsui centro","Tsim Sha Tsui Kowloon Hong Kong","hk-neon",[9,9,7,8,6,7,7,7,9,6],[20,5,50,45,15,40],[QEH,KWH],
  "The busiest tourist heart of Kowloon: Star Ferry, Clock Tower, Kowloon Park, big malls, old streets with cafés.","El corazón turístico de Kowloon: Star Ferry, Torre del Reloj, Parque de Kowloon, grandes centros comerciales y calles antiguas.",
  "Everything from noodle shops and cha chaan teng to food courts and bakeries within minutes.","De todo: fideos, cha chaan teng, zonas de comida y panaderías a pocos minutos.",
  "Star Ferry, Clock Tower, Kowloon Park, Former Marine Police HQ, Peninsula Hotel, Avenue of Stars.","Star Ferry, Torre del Reloj, Parque de Kowloon, antigua sede de la Policía Marítima, Hotel Peninsula, Avenida de las Estrellas.",
  "Crowded pavements and footbridges: allow extra time; malls give air-conditioned lifts and level routes.","Aceras y pasarelas con mucha gente; los centros comerciales dan ascensores y rutas planas con aire.",
  "Lively and well lit until late, which many people find reassuring, but busy and noisy. Pick a hotel on a quieter side street.","Animado y bien iluminado hasta tarde, lo que tranquiliza a muchos, pero ruidoso. Mejor un hotel en una calle lateral.",
  ["Most to do on foot","MTR and ferry nearby","Food of every price"],["Lo máximo a pie","MTR y ferry cerca","Comida de todos los precios"],["Noise and crowds","Hotels can be small or pricey for a family of four"],["Ruido y gente","Hoteles pequeños o caros para cuatro"]),
 H("central","Central","Central","Central Hong Kong Island","hk-peak",[8,9,9,8,5,6,6,6,9,7],[5,20,40,45,30,35],[QMH,ADV],
  "Skyscrapers beside Victorian-era streets, markets and the Peak Tram. Old and new side by side.","Rascacielos junto a calles de la época victoriana, mercados y el tranvía del Peak. Lo viejo y lo nuevo, juntos.",
  "Dai pai dong and cha chaan teng in the lanes; Central Market food hall; plenty of cafés.","Dai pai dong y cha chaan teng en los callejones; mercado de Central; muchos cafés.",
  "Tai Kwun, Central Market, PMQ, St John's Cathedral, Peak Tram, Star Ferry.","Tai Kwun, Central Market, PMQ, catedral de St John, tranvía del Peak, Star Ferry.",
  "Steep slopes and stairs off the main streets; the covered footbridges and the long Mid-Levels escalator help, but check each route with a pushchair.","Cuestas y escaleras fuera de las calles principales; las pasarelas cubiertas y la escalera mecánica ayudan, pero hay que revisar cada ruta con cochecito.",
  "Very easy by MTR and ferry, but hotels are expensive and rooms small. Hills make a toddler day tiring.","Muy fácil en MTR y ferry, pero los hoteles son caros y pequeños. Las cuestas cansan a un niño pequeño.",
  ["Best old-meets-new feel","Excellent MTR"],["Lo mejor de lo viejo y lo nuevo","MTR excelente"],["Expensive hotels","Hills and stairs","Far from QEH"],["Hoteles caros","Cuestas y escaleras","Lejos del QEH"]),
 H("sheungwan","Sheung Wan","Sheung Wan","Sheung Wan Hong Kong","hk-temple",[8,7,10,9,4,6,6,6,6,7],[8,25,40,45,30,35],[QMH,ADV],
  "The most heritage-rich area: Man Mo Temple, Hollywood Road antiques, Cat Street, dried-seafood streets, indie cafés.","La zona con más patrimonio: templo Man Mo, antigüedades de Hollywood Road, Cat Street, calles de mariscos secos y cafés independientes.",
  "Cooked food centre in the Sheung Wan Complex (check current opening), noodle shops, bakeries, many independent cafés.","Centro de comida cocinada en el Sheung Wan Complex (comprobar horario), tiendas de fideos, panaderías y muchos cafés independientes.",
  "Man Mo Temple, Hollywood Road, Cat Street, Pottinger Street, Tai Kwun and Central Market a short walk away.","Templo Man Mo, Hollywood Road, Cat Street, Pottinger Street, y Tai Kwun y Central Market cerca.",
  "Steep, with many steps: the hardest area for a pushchair. A baby carrier helps.","Empinado y con muchos escalones: la zona más difícil para cochecito. Ayuda una mochila portabebés.",
  "Safe and lively by day; hills and stairs with a toddler and luggage are the real challenge.","Seguro y animado de día; el reto real son las cuestas y escaleras con un niño y maletas.",
  ["Best for history and culture","Independent cafés"],["Lo mejor para historia y cultura","Cafés independientes"],["Steep and stepped","Few big family hotels"],["Empinado y con escalones","Pocos hoteles familiares grandes"]),
 H("admiralty","Admiralty","Admiralty","Admiralty Hong Kong","hk-harbour",[6,9,5,6,7,6,7,7,9,7],[8,20,40,45,30,35],[QMH,ADV],
  "Business and shopping district with Hong Kong Park and a major MTR interchange; links by footbridge to malls.","Zona de negocios y compras con el Parque de Hong Kong y un gran cruce de MTR; pasarelas hasta los centros comerciales.",
  "Mall food courts and hotel restaurants; fewer small local eateries than Central or Wan Chai.","Zonas de comida de centros comerciales y restaurantes de hotel; menos locales pequeños que Central o Wan Chai.",
  "Hong Kong Park and aviary, Pacific Place, Tamar Park, short walks to Central and Wan Chai.","Parque de Hong Kong y pajarera, Pacific Place, Parque Tamar, paseos cortos a Central y Wan Chai.",
  "Good: covered footbridges and lifts between malls and MTR.","Bien: pasarelas cubiertas y ascensores entre centros comerciales y MTR.",
  "Easy to move around and well connected; quiet evenings.","Fácil de moverse y bien conectado; noches tranquilas.",
  ["Great MTR","Covered links","Parks"],["MTR excelente","Pasos cubiertos","Parques"],["Hotels tend to be expensive","Less local flavour"],["Hoteles caros","Menos sabor local"]),
 H("wanchai","Wan Chai","Wan Chai","Wan Chai Hong Kong","hk-market",[8,8,7,9,6,7,6,5,7,6],[12,25,45,50,35,40],[ADV,PYN],
  "Mix of old streets, wet markets, Blue House, Hong Kong Museum of Medical Sciences and the harbourfront convention area.","Mezcla de calles antiguas, mercados, la Casa Azul y el paseo del puerto.",
  "Excellent value: cha chaan teng, noodle shops, wet markets, bakeries and fruit stalls.","Muy buena relación calidad-precio: cha chaan teng, fideos, mercados, panaderías y fruta.",
  "Blue House, Hung Shing Temple, Wan Chai markets, Golden Bauhinia Square, tram.","Casa Azul, templo Hung Shing, mercados, Golden Bauhinia, tranvía.",
  "Pavements are narrow in the market lanes and there are footbridges; mixed for a pushchair.","Aceras estrechas en los mercados y pasarelas; regular para cochecito.",
  "Busy but very lived-in; many late eateries.","Concurrido pero muy vivido; muchos locales abiertos hasta tarde.",
  ["Great food value","Old and new mix","Trams"],["Buena comida barata","Mezcla de viejo y nuevo","Tranvías"],["Noisy","Rooms can be small"],["Ruido","Habitaciones pequeñas"]),
 H("westk","West Kowloon","West Kowloon","West Kowloon Cultural District Hong Kong","hk-lights",[4,7,5,5,8,6,7,8,8,8],[20,15,35,40,25,30],[QEH],
  "Newer waterfront with the cultural district (M+, Xiqu Centre), park and big station.","Frente marítimo nuevo con el distrito cultural, parque y gran estación.",
  "Mostly mall dining and hotel restaurants; local eateries are in Jordan and Yau Ma Tei, a short ride away.","Sobre todo comida de centros comerciales y hoteles; lo local está en Jordan y Yau Ma Tei, cerca.",
  "West Kowloon Cultural District, Art Park, Elements mall, high-speed rail station.","Distrito cultural, parque, centro comercial Elements y estación del tren de alta velocidad.",
  "Very good: wide, level and mostly new.","Muy bueno: ancho, plano y casi todo nuevo.",
  "Quiet and easy; fewer things on the doorstep.","Tranquilo y fácil; menos cosas en la puerta.",
  ["Pushchair-friendly","Airport Express in the area"],["Bueno para cochecito","Airport Express cerca"],["Less local atmosphere","Few cheap eateries"],["Menos ambiente local","Pocos sitios baratos"]),
 H("jordan","Jordan","Jordan","Jordan Kowloon Hong Kong","hk-taxi",[8,8,7,9,5,9,5,4,7,7],[20,8,45,45,12,40],[QEH,KWH],
  "Everyday Kowloon: Temple Street Night Market, noodle shops, fruit stalls, Yau Ma Tei Theatre, close to Kowloon Park.","Kowloon cotidiano: mercado nocturno de Temple Street, fideos, fruterías y cerca del Parque de Kowloon.",
  "Strong: Temple Street cooked-food stalls, noodle and congee shops, fruit and juice stalls, bakeries.","Muy bueno: puestos de Temple Street, fideos y congee, fruta y zumos, panaderías.",
  "Temple Street Night Market, Tin Hau Temple (Yau Ma Tei), Jade Market, Kowloon Park.","Mercado nocturno de Temple Street, templo Tin Hau, mercado de jade, Parque de Kowloon.",
  "Narrow pavements and street stalls; hard with a pushchair at busy times.","Aceras estrechas y puestos; difícil con cochecito en horas punta.",
  "Lively and busy; Queen Elizabeth Hospital is the closest hospital.","Animado y concurrido; el hospital Queen Elizabeth es el más cercano.",
  ["Best food value","Closest A&E"],["Mejor comida barata","Urgencias más cerca"],["Few 4-5 star family hotels","Crowded"],["Pocos hoteles familiares de 4-5 estrellas","Concurrido"]),
 H("mongkok","Mong Kok","Mong Kok","Mong Kok Hong Kong","hk-market",[8,9,5,9,3,8,5,2,8,6],[25,12,50,50,3,45],[KWH,QEH],
  "The most crowded, loudest and most local district: street markets, Ladies Market, Goldfish Street, sneaker street.","El barrio más concurrido, ruidoso y local: mercados callejeros, Ladies Market, calle de los peces de colores.",
  "Huge range of cheap local food, desserts, egg waffles and tea shops.","Enorme variedad de comida local barata, postres, gofres de huevo y tés.",
  "Ladies Market, Goldfish Market, Flower Market, Langham Place.","Ladies Market, mercado de peces, mercado de flores, Langham Place.",
  "Very crowded pavements: tough with a pushchair.","Aceras muy llenas: difícil con cochecito.",
  "Safe and busy at all hours but loud: not ideal for sleep.","Seguro y concurrido a todas horas pero ruidoso: no ideal para dormir.",
  ["Cheapest food","Great MTR"],["Comida más barata","MTR excelente"],["Noise","Crowds","Little green space"],["Ruido","Gente","Poco verde"]),
 H("hunghom","Hung Hom","Hung Hom","Hung Hom Hong Kong","hk-mtr",[5,7,4,6,7,7,6,6,7,6],[30,12,55,55,25,45],[QEH],
  "Residential waterfront next to Whampoa Garden and Hung Hom Station (cross-border and local trains).","Zona residencial junto al mar, con Whampoa Garden y la estación de Hung Hom.",
  "Local eateries in Whampoa and Hung Hom, plus mall food courts.","Locales en Whampoa y Hung Hom y zonas de comida en centros comerciales.",
  "Hung Hom waterfront, Whampoa dining, Hung Hom Station.","Paseo de Hung Hom, restaurantes de Whampoa, estación de Hung Hom.",
  "Mostly flat and residential; good for a pushchair.","Casi todo plano y residencial; bueno para cochecito.",
  "Quiet residential feel.","Ambiente residencial tranquilo.",
  ["Quieter","Value"],["Más tranquilo","Buen precio"],["Fewer sights on foot"],["Pocas cosas a pie"]),
 H("tsuenwan","Tsuen Wan West","Tsuen Wan Oeste","Tsuen Wan West Hong Kong","h-nina",[6,8,5,7,8,7,8,6,8,8],[40,35,35,25,25,30],[YCH],
  "Newer waterfront with big malls, parks and playgrounds; the older Tsuen Wan town is close.","Frente marítimo nuevo con grandes centros comerciales, parques y parques infantiles.",
  "Mall food courts, supermarkets and local eateries in old Tsuen Wan.","Zonas de comida, supermercados y locales en el viejo Tsuen Wan.",
  "Nina Park, waterfront, Sam Tung Uk Museum, nearby Lantau and Airport routes.","Parque Nina, paseo marítimo, museo Sam Tung Uk.",
  "Very good: covered footbridges and lifts between malls.","Muy bueno: pasarelas cubiertas y ascensores.",
  "Easy and quiet; further from the old-Hong-Kong feel, so most sights need a 30-40 minute ride.","Fácil y tranquilo; los puntos de interés están a 30-40 minutos.",
  ["Big rooms","Airport 25-30 min","Families"],["Habitaciones grandes","Aeropuerto en 25-30 min","Familias"],["Far from heritage areas"],["Lejos de las zonas de patrimonio"]),
 H("tungchung","Tung Chung","Tung Chung","Tung Chung Hong Kong","hk-ngong",[5,7,4,5,8,7,7,6,8,10],[45,50,5,25,50,15],[NLH],
  "Lantau new town beside the airport, Ngong Ping cable car and Citygate outlets.","Ciudad nueva en Lantau junto al aeropuerto, con el teleférico Ngong Ping y Citygate.",
  "Mall food courts and supermarkets; fewer local street eateries.","Zonas de comida y supermercados; menos locales callejeros.",
  "Ngong Ping 360, Tai O village, Tung Chung Fort, Citygate Outlets.","Ngong Ping 360, aldea de Tai O, fuerte de Tung Chung, Citygate.",
  "Flat, new and pushchair-friendly.","Plano, nuevo y bueno para cochecito.",
  "Simple and close to the airport; a long ride to the city sights.","Sencillo y cerca del aeropuerto; lejos de lo que ver en la ciudad.",
  ["Airport 10-15 min","Ngong Ping nearby"],["Aeropuerto a 10-15 min","Ngong Ping cerca"],["50 min to Kowloon sights"],["50 min a Kowloon"]),
 H("shatin","Sha Tin","Sha Tin","Sha Tin Hong Kong","hk-buddha",[5,7,6,6,7,8,6,7,8,5],[45,40,65,60,40,55],[SHA],
  "New-town riverside with the Heritage Museum, Ten Thousand Buddhas Monastery nearby and big malls.","Ciudad nueva junto al río con el Museo del Patrimonio y el monasterio de los Diez Mil Budas cerca.",
  "Mall food courts and local eateries around New Town Plaza.","Zonas de comida y locales alrededor de New Town Plaza.",
  "Hong Kong Heritage Museum, Shing Mun River promenade, Ten Thousand Buddhas Monastery.","Museo del Patrimonio, paseo del río, monasterio de los Diez Mil Budas.",
  "Flat and covered; pushchair-friendly.","Plano y cubierto; bueno para cochecito.",
  "Quiet; far from most things we want.","Tranquilo; lejos de casi todo lo que queremos.",
  ["Parks and museums","Good hospitals"],["Parques y museos","Buenos hospitales"],["Long way from airport and Kowloon"],["Lejos del aeropuerto y de Kowloon"])]
for h in O["hoods"]:
    for a in h["ae"]: pass
O["hoodFlagNote"]="Scores are my judgement from general knowledge of each area, not measurements. Where the hospital is marked 'unverified', its A&E must be checked on the Hospital Authority website."
json.dump(O,open("data/hk-stay.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
print(len(O["hoods"]))
