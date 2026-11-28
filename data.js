// =====================================================================
//  VALORANT MANAGER — banco de dados
//  Elencos e números (rating / ACS / agentes) tirados das páginas de
//  estatísticas da VLR.gg: VCT 2026 Stage 2 (Américas, EMEA, Pacífico,
//  China) e Challengers 2026 Brasil Stage 1. Formato do jogador:
//  "nick|rating|ACS|agentes". Edite à vontade para atualizar elencos.
// =====================================================================

const LEAGUES = [
  { id: 'AME',  name: 'VCT Américas',        tier: 1, short: 'Américas' },
  { id: 'EMEA', name: 'VCT EMEA',            tier: 1, short: 'EMEA' },
  { id: 'PAC',  name: 'VCT Pacífico',        tier: 1, short: 'Pacífico' },
  { id: 'CN',   name: 'VCT China',           tier: 1, short: 'China' },
  { id: 'CBR',  name: 'Challengers Brasil',  tier: 2, short: 'Challengers BR' },
  { id: 'CMU',  name: 'Challengers Mundial', tier: 2, short: 'Challengers Mundial' },
];

// t=tag, n=nome, l=liga, c=cor, f=fãs (mil), $=caixa (US$ mil), m=ajuste de nível dos números,
// home=região de promoção, br=time brasileiro (cai para o Challengers Brasil)
const TEAMS = [
  // ---------------- VCT AMÉRICAS ----------------
  { t:'100T', n:'100 Thieves', l:'AME', c:'#e0262b', f:1500, $:2600, m:0, home:'AME', p:'Asuna|1.19|243|phoenix,omen;bang|1.05|178|omen,harbor,viper;Cryocells|1.05|191|cypher,viper,chamber;vora|1.05|187|sova,fade,skye;Timotino|1.02|221|neon,jett' },
  { t:'C9', n:'Cloud9', l:'AME', c:'#1ea6dd', f:1500, $:2600, m:0, home:'AME', p:'OXY|1.17|261|neon,raze,yoru;Jackk|1.03|170|sova,fade,skye;FireBallOps|0.96|193|cypher,vyse,viper;v1c|0.92|176|omen,harbor,viper;Zellsis|0.82|164|viper,kayo,sage' },
  { t:'EG', n:'Evil Geniuses', l:'AME', c:'#2b5bd7', f:700, $:1700, m:0, home:'AME', p:'dgzin|1.02|233|neon,jett,raze;zerona|0.96|206|phoenix,viper,yoru;supamen|0.95|182|omen,viper;bao|0.95|171|cypher,omen,vyse;Paincakes|0.86|160|sova,fade,skye' },
  { t:'ENVY', n:'ENVY', l:'AME', c:'#3d7fff', f:600, $:1600, m:0, home:'AME', p:'Rossy|0.99|174|omen,viper,astra;nightz|0.98|206|phoenix,omen,yoru;Demon1|0.96|187|chamber,omen,killjoy;GLYPH|0.92|172|sova,fade,kayo;keznit|0.80|193|neon,jett,raze' },
  { t:'FUR', n:'FURIA', l:'AME', c:'#d9d9d9', f:1800, $:2200, m:0, home:'AME', br:1, p:'basic|1.18|215|phoenix,harbor,kayo;eeiu|1.17|222|sova,skye;Shyy|1.07|200|cypher,viper,chamber;artzin|0.91|184|omen,astra,harbor;koalanoob|0.83|198|neon,jett,yoru;C0M|0.82|156|sova,fade' },
  { t:'G2', n:'G2 Esports', l:'AME', c:'#f04a4a', f:900, $:2300, m:0, home:'AME', p:'trent|1.16|195|sova,skye,fade;BABYBAY|1.06|197|chamber,vyse,waylay;leaf|1.06|206|viper,sage,yoru;valyn|0.98|190|omen,harbor,astra;jawgemo|0.88|202|neon,raze,phoenix' },
  { t:'KRÜ', n:'KRÜ Esports', l:'AME', c:'#ff3d9a', f:900, $:1800, m:0, home:'AME', p:'heat|1.07|199|chamber,phoenix,raze;Less|1.04|203|viper,omen,cypher;mwzera|1.02|200|fade,sova;saadhak|0.83|161|kayo,omen,harbor;Dantedeu5|0.78|178|neon,waylay,phoenix' },
  { t:'LEV', n:'Leviatán', l:'AME', c:'#39b4ff', f:1000, $:1900, m:0, home:'AME', p:'Sato|1.13|224|phoenix,omen,yoru;kiNgg|1.12|192|viper,astra,omen;Neon|1.09|193|chamber,omen,jett;blowz|0.99|171|fade,sova,skye;spike|0.94|217|neon,omen' },
  { t:'LOUD', n:'LOUD', l:'AME', c:'#3bff3b', f:4000, $:3200, m:0, home:'AME', br:1, p:'lukxo|1.16|238|chamber,yoru,viper;erde|1.07|198|omen,sage,astra;DaviH|0.99|163|sova,fade;Darker|0.94|185|omen,phoenix,viper;tkzin|0.91|210|neon,waylay,raze' },
  { t:'MIBR', n:'MIBR', l:'AME', c:'#7aa6ff', f:1800, $:2500, m:0, home:'AME', br:1, p:'Verno|1.16|208|sova,fade,omen;aspas|1.09|230|neon,jett,raze;zekken|1.04|213|phoenix,omen,neon;Mazino|0.95|183|omen,harbor,vyse;tex|0.89|168|cypher,viper,vyse' },
  { t:'NRG', n:'NRG', l:'AME', c:'#ff7a1a', f:1200, $:2600, m:0, home:'AME', p:'brawk|1.16|216|sova,vyse;skuba|1.08|186|viper,cypher,omen;keiko|1.08|201|jett,chamber,omen;Ethan|1.00|185|kayo,phoenix,omen;mada|0.99|212|neon,phoenix,harbor' },
  { t:'SEN', n:'Sentinels', l:'AME', c:'#e3002b', f:3000, $:3000, m:0, home:'AME', p:'johnqt|1.13|200|harbor,omen,phoenix;cortezia|1.04|200|viper,vyse,cypher;Marved|1.00|174|harbor,omen,viper;Reduxx|0.98|203|omen,phoenix,jett;JonahP|0.92|172|sova,fade,skye;Jerrwin|0.86|195|waylay,neon,raze' },

  // ---------------- VCT EMEA ----------------
  { t:'BBL', n:'BBL Esports', l:'EMEA', c:'#f2c200', f:700, $:1700, m:0, home:'EMEA', p:'lovers rock|1.16|232|yoru,neon;Loita|1.12|198|omen,astra;Lar0k|1.00|204|waylay,deadlock,raze;Crewen|0.99|188|cypher,vyse,viper;Rosé|0.83|161|sova,fade' },
  { t:'VIT', n:'Team Vitality', l:'EMEA', c:'#ffe600', f:900, $:2300, m:0, home:'EMEA', p:'Sayonara|1.19|201|sova,fade,viper;Chronicle|1.17|226|chamber,vyse,viper;Derke|0.98|213|jett,neon,raze;Jamppi|0.97|211|phoenix,yoru,fade;PROFEK|0.91|169|omen,astra,harbor' },
  { t:'KC', n:'Karmine Corp', l:'EMEA', c:'#00b8ff', f:1500, $:2400, m:0, home:'EMEA', p:'N4RRATE|1.21|235|chamber,phoenix,sage;Avez|1.14|200|fade,sova;LewN|1.10|239|neon,raze;dos9|1.06|186|omen,harbor;SUYGETSU|0.88|164|viper,cypher,astra' },
  { t:'TL', n:'Team Liquid', l:'EMEA', c:'#2f6dd8', f:1100, $:2400, m:0, home:'EMEA', p:'kamo|1.17|248|phoenix,raze,yoru;nAts|1.16|217|cypher,viper,vyse;trexx|1.10|199|sova,fade,skye;Kicks|0.97|169|omen,harbor,tejo;purp0|0.92|186|jett,neon,chamber;LohaN|0.52|118|viper' },
  { t:'FUT', n:'FUT Esports', l:'EMEA', c:'#e30a17', f:600, $:1500, m:0, home:'EMEA', p:'yetujey|1.04|197|cypher,viper,astra;s0pp|1.04|224|neon,jett;KROSTALY|1.00|180|sova,skye,fade;sociablEE|0.92|179|omen,breach,phoenix;xeus|0.87|192|waylay,raze,phoenix' },
  { t:'M8', n:'Gentle Mates', l:'EMEA', c:'#ff8bd4', f:900, $:1700, m:0, home:'EMEA', p:'marteen|1.23|254|phoenix,raze,yoru;Proxh|0.93|176|omen;starxo|0.90|172|sova,fade;H1ber|0.86|165|cypher,viper;bipo|0.83|160|cypher,viper;Minny|0.82|196|neon,jett,waylay' },
  { t:'TH', n:'Team Heretics', l:'EMEA', c:'#ffb400', f:1200, $:2200, m:0, home:'EMEA', p:'Wo0t|1.14|231|chamber,jett,yoru;RieNs|1.12|217|sova,fade,viper;Boo|1.05|184|omen,astra,fade;benjyfishy|0.95|183|cypher,vyse,sage;koshmaras|0.87|191|neon,phoenix,omen' },
  { t:'NAVI', n:'Natus Vincere', l:'EMEA', c:'#fff200', f:1100, $:2000, m:0, home:'EMEA', p:'hiro|1.12|221|cypher,viper,chamber;Ruxic|1.08|211|omen,astra,harbor;chloric|0.91|177|sova,skye,fade;CyvOph|0.88|163|sage,phoenix,kayo;ExiT|0.87|209|neon,waylay,phoenix;Kolosha|0.71|182|neon' },
  { t:'FNC', n:'Fnatic', l:'EMEA', c:'#ff5900', f:2500, $:2900, m:0, home:'EMEA', p:'Alfajer|1.06|238|neon,chamber,cypher;Cloud|1.04|187|viper,fade,sova;crashies|0.99|186|fade,viper,cypher;kaajak|0.92|205|neon,yoru,raze;Boaster|0.77|143|omen,astra,harbor' },
  { t:'GX', n:'GIANTX', l:'EMEA', c:'#c79bff', f:600, $:1500, m:0, home:'EMEA', p:'westside|0.98|198|cypher,phoenix;ara|0.96|221|neon,jett,raze;neT|0.94|191|sova,fade;Jesse|0.83|152|omen,phoenix,brimstone;Flickless|0.82|171|viper,phoenix,omen' },
  { t:'PCF', n:'Pcific Esports', l:'EMEA', c:'#00e0c0', f:400, $:1300, m:0, home:'EMEA', p:'waddle|0.98|194|fade,sova,phoenix;al0rante|0.97|198|viper,cypher;NINJA|0.95|190|chamber,deadlock,sage;qpert|0.84|162|omen,harbor;seven|0.82|191|neon,phoenix,raze' },
  { t:'EF', n:'Eternal Fire', l:'EMEA', c:'#ff3b30', f:500, $:1300, m:0, home:'EMEA', p:'Favian|1.06|228|neon,veto,waylay;Izzy|0.95|203|neon;echo|0.93|195|viper,cypher,vyse;Spear|0.92|203|neon,phoenix,jett;audaz|0.89|153|omen,astra;nekky|0.86|176|fade,sova' },

  // ---------------- VCT PACÍFICO ----------------
  { t:'GEN', n:'Gen.G', l:'PAC', c:'#b8952c', f:1200, $:2400, m:0, home:'PAC', p:'t3xture|1.09|235|chamber,raze,phoenix;Karon|1.06|195|omen,astra,harbor;Raxcal|1.03|192|sage,vyse,phoenix;Ash|0.92|219|neon;Efina|0.77|150|fade,sova' },
  { t:'GE', n:'Global Esports', l:'PAC', c:'#ff2d55', f:500, $:1400, m:0, home:'PAC', p:'xavi8k|1.13|208|astra,omen,sova;PatMen|1.07|221|omen,viper,skye;UdoTan|1.03|222|raze,neon,waylay;Kr1stal|1.01|175|sova,tejo,killjoy;Autumn|0.99|192|yoru,veto,chamber' },
  { t:'VL', n:'VARREL', l:'PAC', c:'#8a5cff', f:400, $:1300, m:0, home:'PAC', p:'Foxy9|1.12|236|viper,cypher,chamber;XuNa|1.09|203|fade,sova,tejo;Klaus|1.05|181|omen,raze;oonzmlp|0.99|185|sage,phoenix,vyse;Zexy|0.88|190|raze,neon,jett;C1ndeR|0.83|151|omen,astra' },
  { t:'PRX', n:'Paper Rex', l:'PAC', c:'#ff2ea0', f:2500, $:2600, m:0, home:'PAC', p:'something|1.11|212|yoru,sage,viper;d4v41|1.06|198|viper,chamber,sage;invy|1.03|187|sova,fade,harbor;f0rsakeN|0.98|204|omen,harbor,miks;Jinggg|0.92|198|raze,harbor,waylay' },
  { t:'DRX', n:'KIWOOM DRX', l:'PAC', c:'#5aa9ff', f:1200, $:2200, m:0, home:'PAC', p:'HYUNMIN|1.06|225|phoenix,raze,yoru;yong|1.05|213|cypher,vyse,chamber;BeYN|1.01|187|sova,fade,skye;free1ng|0.94|197|neon,chamber,cypher;MaKo|0.92|181|omen,viper;Flicker|0.67|151|waylay,neon' },
  { t:'NS', n:'Nongshim RedForce', l:'PAC', c:'#e61e2b', f:500, $:1500, m:0, home:'PAC', p:'Xross|1.09|194|sova,phoenix,fade;Rb|1.05|193|omen,yoru,harbor;Dambi|1.05|221|neon,waylay,jett;Francis|1.05|220|yoru,sova,omen;Ivy|0.98|198|cypher,viper,killjoy' },
  { t:'T1', n:'T1', l:'PAC', c:'#e2012d', f:1500, $:2500, m:0, home:'PAC', p:'iZu|1.10|204|sova,fade,neon;stax|1.08|185|omen,harbor;BuZz|1.07|229|neon,phoenix,raze;Meteor|1.06|222|yoru,chamber,jett;Munchkin|0.98|184|viper,cypher,sova;DH|0.88|171|omen,cypher,viper' },
  { t:'DFM', n:'DetonatioN FocusMe', l:'PAC', c:'#2e86ff', f:600, $:1500, m:0, home:'PAC', p:'Akame|1.17|223|sova,skye,fade;Meiy|1.13|244|jett,neon,waylay;SSeeS|0.94|167|omen,viper,vyse;yatsuka|0.93|199|neon,raze,phoenix;Caedye|0.89|178|cypher,omen,viper' },
  { t:'RRQ', n:'Rex Regum Qeon', l:'PAC', c:'#ffb020', f:900, $:1600, m:0, home:'PAC', p:'Monyet|1.14|216|omen,astra,harbor;crazyguy|1.02|207|sova,fade,sage;Jemkin|1.01|198|yoru,waylay,chamber;xffero|0.99|187|cypher,sage,veto;Xan|0.86|201|neon,raze;Kushy|0.66|167|phoenix,fade,sage' },
  { t:'TS', n:'Team Secret', l:'PAC', c:'#f0f0f0', f:500, $:1400, m:0, home:'PAC', p:'Zeus|1.03|224|neon,jett,raze;Sylvan|1.01|195|omen,astra,brimstone;STYRON|0.93|183|sova,fade,skye;kellyS|0.91|192|viper,phoenix,kayo;skye|0.90|192|cypher;natz|0.82|174|cypher,vyse,waylay' },
  { t:'ZETA', n:'ZETA DIVISION', l:'PAC', c:'#ffe14d', f:900, $:1700, m:0, home:'PAC', p:'eKo|1.03|206|yoru,fade,sova;SyouTa|0.97|204|cypher,viper,vyse;Absol|0.95|213|neon,waylay,yoru;Xdll|0.91|173|sage,sova,skye;SugarZ3ro|0.84|167|omen,harbor' },
  { t:'FS', n:'FULL SENSE', l:'PAC', c:'#ff6a00', f:400, $:1300, m:0, home:'PAC', p:'primmie|1.15|235|jett,waylay,deadlock;Killua|1.03|195|skye,sova,fade;JitBoyS|0.93|213|neon,raze,phoenix;Crws|0.89|156|omen,astra,harbor;seph1roth|0.85|173|cypher,omen,killjoy' },

  // ---------------- VCT CHINA ----------------
  { t:'DRG', n:'Dragon Ranger Gaming', l:'CN', c:'#e11d48', f:500, $:1400, m:-2, home:'CN', p:'vo0kashu|1.27|234|cypher,viper;Nicc|1.01|184|skye,fade,sova;Life|0.96|213|neon,jett,waylay;Verse|0.93|182|omen,harbor;SpiritZ1|0.91|214|waylay,yoru,jett' },
  { t:'TYL', n:'TYLOO', l:'CN', c:'#ff7700', f:600, $:1500, m:-2, home:'CN', p:'slowly|1.22|250|waylay,jett,chamber;splash|1.19|247|raze,neon,phoenix;Erv|1.10|184|omen,kayo,waylay;Scales|1.06|196|cypher,viper,sage;SiuFatBB|1.03|165|fade,sova,skye' },
  { t:'BLG', n:'Bilibili Gaming', l:'CN', c:'#46c3ff', f:900, $:1800, m:-2, home:'CN', p:'Knight|1.17|220|omen,fade,sova;whzy|1.07|229|raze,yoru,chamber;rushia|0.92|193|cypher,neon,viper;nephh|0.88|182|omen,fade,skye;FT|0.86|176|waylay,omen,phoenix' },
  { t:'NOVA', n:'Nova Esports', l:'CN', c:'#f5b700', f:600, $:1500, m:-2, home:'CN', p:'Ezeir|1.16|209|omen,astra,harbor;GuanG|1.10|208|viper,cypher,chamber;swagzor|1.09|253|neon,raze,waylay;cb|1.06|200|phoenix,skye,killjoy;qiutiaN|0.86|164|fade,sova,deadlock' },
  { t:'EDG', n:'EDward Gaming', l:'CN', c:'#cfcfcf', f:1500, $:2100, m:-2, home:'CN', p:'CHICHOO|1.15|215|cypher,viper,phoenix;nobody|0.99|202|sova,skye,fade;ZmjjKK|0.96|246|jett,neon,chamber;Smoggy|0.90|184|omen,harbor,raze;Jieni7|0.86|181|kayo,omen,vyse' },
  { t:'TE', n:'Trace Esports', l:'CN', c:'#9b5cff', f:500, $:1400, m:-2, home:'CN', p:'deLb|1.10|214|cypher,viper,vyse;FengF|1.03|204|sova,raze,neon;LuoK1ng|1.00|177|omen,harbor;Kai|0.90|216|jett,waylay,neon;FKEY|0.79|175|fade,kayo,sage' },
  { t:'TEC', n:'Titan Esports Club', l:'CN', c:'#3fd17f', f:400, $:1300, m:-2, home:'CN', p:'Coco|1.05|189|omen,viper,astra;ra1ny|1.01|225|neon,raze;lucas|0.96|192|sova,fade,tejo;Dynamite|0.93|206|phoenix,neon,waylay;Haodong|0.92|177|cypher,omen;Spitfires|0.79|184|phoenix,sage,waylay' },
  { t:'FPX', n:'FunPlus Phoenix', l:'CN', c:'#ff2e2e', f:800, $:1700, m:-2, home:'CN', p:'coconut|1.10|185|sova,fade,tejo;KovaQ|1.02|192|omen,harbor,astra;AAAAY|1.00|200|cypher,viper,clove;Xlele|0.96|191|neon,jett,raze;Setrod|0.95|216|neon,chamber,vyse' },
  { t:'WOL', n:'Wolves Esports', l:'CN', c:'#ffcc00', f:500, $:1400, m:-2, home:'CN', p:'Spring|1.10|216|viper,omen;yosemite|1.07|202|vyse,cypher,killjoy;Deryeon|0.98|191|omen,kayo,raze;glacier|0.95|225|neon,raze,jett;aluba|0.93|169|sova,fade,skye' },
  { t:'AG', n:'All Gamers', l:'CN', c:'#ff4d6d', f:500, $:1400, m:-2, home:'CN', p:'f4ngeer|1.08|230|neon,jett,chamber;Shr1mp|1.06|183|sova,fade,skye;K1ra|1.06|222|omen,raze,phoenix;iamgrq|1.03|196|omen,phoenix,kayo;Bai|0.95|186|cypher,viper,neon' },
  { t:'AT', n:'A-Team', l:'CN', c:'#57c7ff', f:300, $:1200, m:-2, home:'CN', p:'Layla|1.05|215|sage,vyse,cypher;monk|1.02|190|omen;Eren|0.97|210|cypher,viper,waylay;Folykiki|0.88|202|neon,waylay;Dingwei|0.80|156|fade,sova' },
  { t:'XLG', n:'Xi Lai Gaming', l:'CN', c:'#ff9f1a', f:400, $:1300, m:-2, home:'CN', p:'Lysoar|1.06|205|omen,harbor,vyse;happywei|1.01|200|viper,omen,cypher;WsLeo|1.00|195|fade,sova,skye;Rarga|0.99|218|neon,phoenix,jett;NoMan|0.90|185|waylay,raze,jett;Sharks|0.89|190|jett,raze' },
  { t:'KBG', n:'Keepbest Gaming', l:'CN', c:'#7bd389', f:300, $:1200, m:-2, home:'CN', p:'Ying|1.06|209|viper,breach,phoenix;Tonk|1.04|211|cypher,viper;sibeastw0w|1.01|181|sova,kayo;Krst1Ng|0.95|163|omen,harbor;Akeman|0.80|201|neon,jett' },
  { t:'JDG', n:'JD Gaming', l:'CN', c:'#e4002b', f:700, $:1600, m:-2, home:'CN', p:'zhe|1.05|221|neon,chamber,phoenix;Yuicaw|1.02|200|cypher,viper,vyse;jkuro|0.95|190|raze,jett,waylay;BerLIN|0.95|181|sova,fade,skye;crownfisher|0.93|185|omen,harbor,jett' },

  // ---------------- CHALLENGERS BRASIL (tier 2) ----------------
  // Fluxo W7M e 2Game: números da VCT Américas Stage 2 (jogaram o Play-In). Os demais: Challengers BR Stage 1.
  { t:'FX', n:'Fluxo W7M', l:'CBR', c:'#a46bff', f:350, $:420, m:-1, home:'AME', br:1, p:'Palla|1.06|234|waylay,jett,neon;tuyz|0.94|171|omen,harbor,astra;Zanatsu|0.92|209|neon,sova,raze;jzz|0.77|141|vyse,viper,cypher;mazin|0.71|140|fade,omen,skye' },
  { t:'2G', n:'2Game Esports', l:'CBR', c:'#ffb703', f:250, $:380, m:-1, home:'AME', br:1, p:'xenom|1.16|214|viper,omen;gobera|0.87|196|neon,jett,raze;frz|0.85|158|sova,skye,fade;qck|0.85|185|phoenix,jett,killjoy;Brinks|0.82|167|omen,cypher' },
  { t:'TSS', n:'Team Solid', l:'CBR', c:'#00d4ff', f:150, $:300, m:-9, home:'AME', br:1, p:'GuhRVN|1.13|201|;havoc|1.05|227|;liazzi|1.03|186|;raafa|0.99|175|;nevoy|0.99|196|' },
  { t:'RED', n:'RED Canids', l:'CBR', c:'#e10600', f:300, $:320, m:-9, home:'AME', br:1, p:'RgLMeister|1.00|184|;skz|0.99|185|;tinchoff|0.98|182|;lowz|0.91|205|;Urango|0.81|184|' },
  { t:'MIBR.A', n:'MIBR Academy', l:'CBR', c:'#7aa6ff', f:120, $:250, m:-9, home:'AME', br:1, p:'sanoj|1.08|212|;Kring|1.05|215|;turkish|1.03|198|;Luid|0.99|210|;aztex|0.92|169|' },
  { t:'FUR.A', n:'FURIA Academy', l:'CBR', c:'#d9d9d9', f:120, $:250, m:-9, home:'AME', br:1, p:'above|1.03|182|;swag|0.94|180|;Bruxo|0.92|187|;lucks|0.91|151|' },
  { t:'F4T', n:'F4TALITY eSports', l:'CBR', c:'#ff006e', f:80, $:200, m:-9, home:'AME', br:1, p:'mixyce|1.14|193|;duhT|1.06|188|;znajder|1.03|233|;Loweed|0.95|180|;vit9ine|0.93|177|;jotinha|0.82|157|' },
  { t:'INTZ', n:'INTZ', l:'CBR', c:'#00e5ff', f:200, $:260, m:-9, home:'AME', br:1, p:'Askia|1.16|201|;Siduzord|1.00|178|;Tisora|0.93|207|;guuih|0.90|162|' },
  { t:'ELV', n:'ELEVATE', l:'CBR', c:'#a3ff12', f:60, $:180, m:-9, home:'AME', br:1, p:'kramarick|1.09|203|;Tiezzi|1.07|231|;dth|1.06|197|;v1nny|0.96|173|;nicksz|0.92|189|' },
  { t:'TBK', n:'TBK Esports', l:'CBR', c:'#ff8c00', f:60, $:180, m:-9, home:'AME', br:1, p:'kon4n|1.10|191|;maestr0|1.09|223|;snw|1.01|216|;Zap|0.98|192|;murizzz|0.97|173|' },
  { t:'PEEK', n:'PEEK', l:'CBR', c:'#f72585', f:50, $:160, m:-9, home:'AME', br:1, p:'Yeah|1.05|208|;PKX|1.04|185|;Nilo|1.01|226|;taka|0.99|210|;Stwz1|0.91|174|;HiiiK|0.89|192|' },

  // ---------------- CHALLENGERS MUNDIAL (tier 2) ----------------
  // Números do Play-In da VCT 2026 Stage 2 de cada região.
  { t:'M80', n:'M80', l:'CMU', c:'#e8e8e8', f:200, $:450, m:-1, home:'AME', p:'Boni|1.07|247|neon,waylay;NiSMO|0.99|212|deadlock,raze,phoenix;alvinboy|0.92|181|cypher,omen;Spaz|0.90|175|omen,viper,harbor;Kyu|0.75|150|sova,fade' },
  { t:'BST', n:'BESTIA', l:'CMU', c:'#ff7f11', f:150, $:350, m:-1, home:'AME', p:'Tacolilla|1.04|217|neon,waylay,raze;david|1.04|194|cypher,viper;Loss|0.99|196|jett,chamber,sage;chubizin|0.84|160|harbor,fade,sova;Melser|0.82|171|omen,sova' },
  { t:'EP', n:'Enterprise Esports', l:'CMU', c:'#4cc9f0', f:120, $:350, m:-1, home:'EMEA', p:'kozzy|1.13|245|neon,raze,jett;MAGNUM|1.07|205|vyse,cypher,astra;paTiTek|0.91|167|omen,harbor,brimstone;iluri|0.90|160|sova,skye,fade;Lime|0.89|188|phoenix,neon,yoru' },
  { t:'FF', n:'Fire Flux Esports', l:'CMU', c:'#ff5400', f:150, $:350, m:-1, home:'EMEA', p:'Kachoww|1.17|260|neon,omen,yoru;hezacoil|1.05|183|astra,omen,vyse;batujnax|1.00|193|fade,sova,skye;DeadInk|0.99|185|waylay,chamber,raze;reazy|0.95|175|viper,omen,sova' },
  { t:'SGE', n:'Eintracht Frankfurt', l:'CMU', c:'#e1000f', f:250, $:400, m:-1, home:'EMEA', p:'azury|1.11|208|viper,fade,omen;MONSTEERR|1.10|217|vyse,phoenix,waylay;Fizzy|1.02|184|astra,omen,cypher;Jamelinho213|1.01|230|neon,raze,jett;musashi|0.91|174|sova,fade,raze' },
  { t:'JL', n:'Joblife', l:'CMU', c:'#4361ee', f:120, $:320, m:-1, home:'EMEA', p:'kamyk|1.09|200|omen,viper,astra;runneR|1.09|216|raze,kayo,jett;Pa1ze|1.02|232|neon,jett;doma|0.98|172|cypher,omen,viper;UNFAKE|0.89|162|sova,fade,skye' },
  { t:'ONG', n:'ONSIDE GAMING', l:'CMU', c:'#2ec4b6', f:120, $:320, m:-1, home:'PAC', p:'Ray|1.15|231|omen,neon,waylay;Xiesta|1.13|237|neon,phoenix,jett;Wolverine|0.99|197|phoenix,cypher,viper;Hermes|0.98|177|cypher,omen,yoru;Cloudy|0.76|142|sova,fade,skye' },
  { t:'QTD', n:'QT DIG', l:'CMU', c:'#ffd166', f:100, $:300, m:-1, home:'PAC', p:'margaret|1.09|214|cypher,viper,chamber;Kippei|0.89|171|omen,astra,harbor;Pkm|0.87|195|neon,jett;yuran|0.76|170|raze,phoenix;Misaya|0.71|155|skye,fade,sova' },
  { t:'SP', n:'Sharper Esports', l:'CMU', c:'#06d6a0', f:100, $:300, m:-1, home:'PAC', p:'NIZ|1.08|197|sova,omen;Apinya|1.03|203|sage,phoenix,sova;PTC|1.02|196|omen,harbor,yoru;Laz|0.95|178|cypher,killjoy,viper;Kadoom|0.85|208|neon' },
  { t:'XIP', n:'XIPTO Esports', l:'CMU', c:'#ef476f', f:100, $:300, m:-1, home:'PAC', p:'endoist|1.11|251|phoenix,raze,neon;aLerT|0.99|184|omen;doffy|0.97|214|neon,yoru,jett;canady|0.94|184|fade,sova,skye;Surf|0.84|177|cypher,killjoy,viper' },
];

// Agentes livres (jogadores do Challengers BR 2026 Stage 1 cujos times não estão no jogo)
const FREE_AGENTS = { m: -9, p: 'peixeh|1.41|228|;raised|1.06|232|;fish|1.06|191|;chadu|1.03|188|;kwn|0.89|166|;spm|0.88|182|;Jelly|1.17|258|;daiki|1.04|192|;Joojina|1.00|172|;Bizerra|0.91|206|;isaa|0.87|165|;shion|1.12|205|;pollo|1.07|216|;pryze|0.95|178|;gbz|0.92|175|;Campos|0.75|187|;desire|0.93|182|;LeeoLoos|1.08|202|;h1perZ|0.97|189|;injaguar|0.93|189|;Blastz|0.80|173|;Mathias|0.72|176|;khaikky|1.08|217|;Renna|1.02|178|;theusz|0.99|206|;ayxrus|0.96|175|;Carmine|0.91|171|;bstrdd|1.06|244|;conir|0.97|166|;waved|0.93|212|;mizzy|0.83|157|;melissa|0.75|139|;Fw|0.97|192|;caiobaz|0.96|197|;prince|0.92|181|;jzn|0.91|198|;rodd|0.83|172|;drakz|0.77|183|;bnj|0.75|161|;lz|0.94|171|;chase|1.04|216|' };

// Bônus de "nome" (experiência / impacto além do número da etapa). Subjetivo — ajuste à vontade.
const REP = { aspas:5, Demon1:5, Derke:4, zekken:4, Jinggg:4, Chronicle:3, something:3, f0rsakeN:3, saadhak:4, Less:3, nAts:3, Boaster:3, Asuna:2, OXY:2, leaf:2, Cryocells:2, Alfajer:2, t3xture:2, Meteor:2, N4RRATE:2, Zellsis:2, kiNgg:2, tuyz:2, crashies:2, ZmjjKK:2, Sayonara:1, trent:1, brawk:1, johnqt:1, Mazino:1, BuZz:1, stax:2, benjyfishy:1, Boo:1, Wo0t:1, RieNs:1, kamo:1, Monyet:1, mwzera:1, xenom:1, Palla:1, heat:1, keiko:1, valyn:1, Ethan:1, d4v41:2, invy:1 };

// IGLs conhecidos (liderança alta)
const IGLS = ['saadhak','Boaster','valyn','Ethan','kiNgg','Mazino','stax','d4v41','bang','Kicks','supamen','johnqt','tuyz','Karon','Sylvan','PROFEK','Rb','MaKo','Rossy','Loita','Ruxic','v1c','Monyet','Ezeir','Erv','Coco','monk','KovaQ'];

const AGENTS = {
  Duelista:   ['jett','raze','phoenix','neon','yoru','reyna','iso','waylay','hush'],
  Iniciador:  ['sova','fade','skye','kayo','breach','gekko','tejo'],
  Controlador:['omen','astra','harbor','viper','brimstone','clove','miks'],
  Sentinela:  ['cypher','killjoy','chamber','sage','deadlock','vyse','veto'],
};

const ALL_MAPS = ['Abyss','Ascent','Bind','Breeze','Corrode','Fracture','Haven','Icebox','Lotus','Pearl','Split','Summit','Sunset'];
// Map pool real da VCT 2026 Stage 2
const START_POOL = ['Ascent','Breeze','Haven','Lotus','Split','Summit','Sunset'];

// Transmissão / analistas / streamers — edite os nomes na aba Configurações do jogo.
const DEFAULT_BOOTH = ['Spacca','Nyang','Xrm'];
const DEFAULT_STREAMERS = [
  { n:'Gaules',  pais:'BR', aud:900, fee:220 },
  { n:'Sacy',    pais:'BR', aud:250, fee:70 },
  { n:'Coreano', pais:'BR', aud:200, fee:55 },
  { n:'tarik',   pais:'US', aud:700, fee:190 },
  { n:'TenZ',    pais:'CA', aud:450, fee:130 },
  { n:'Kyedae',  pais:'CA', aud:300, fee:90 },
  { n:'FNS',     pais:'CA', aud:120, fee:35 },
];

// IGL de cada time (thread "ALL IGLs" da VLR.gg, consenso da comunidade em 2026; c:0 = estimado por mim, não confirmado)
const IGL_TEAM = {
  SEN:{n:'johnqt',c:1}, '100T':{n:'vora',c:1}, NRG:{n:'Ethan',c:1}, C9:{n:'Zellsis',c:1}, EG:{n:'supamen',c:0}, LOUD:{n:'erde',c:1}, FUR:{n:'artzin',c:1}, MIBR:{n:'Verno',c:1}, LEV:{n:'kiNgg',c:1}, 'KRÜ':{n:'saadhak',c:1}, G2:{n:'valyn',c:1}, ENVY:{n:'Rossy',c:1},
  TL:{n:'nAts',c:1}, M8:{n:'starxo',c:1}, TH:{n:'Boo',c:1}, NAVI:{n:'chloric',c:1}, KC:{n:'Avez',c:1}, FUT:{n:'sociablEE',c:1}, FNC:{n:'Boaster',c:1}, VIT:{n:'Jamppi',c:1}, BBL:{n:'Rosé',c:1}, GX:{n:'Jesse',c:0}, EF:{n:'nekky',c:1}, PCF:{n:'qpert',c:1},
  VL:{n:'oonzmlp',c:1}, GE:{n:'xavi8k',c:1}, FS:{n:'Crws',c:1}, GEN:{n:'Karon',c:0}, PRX:{n:'something',c:1}, NS:{n:'Rb',c:1}, T1:{n:'Munchkin',c:1}, TS:{n:'Sylvan',c:0}, ZETA:{n:'SugarZ3ro',c:1}, DRX:{n:'BeYN',c:1}, DFM:{n:'SSeeS',c:1}, RRQ:{n:'crazyguy',c:1},
  EDG:{n:'nobody',c:1}, TEC:{n:'Haodong',c:1}, TYL:{n:'SiuFatBB',c:1}, BLG:{n:'nephh',c:1}, FPX:{n:'KovaQ',c:1}, NOVA:{n:'qiutiaN',c:1}, DRG:{n:'Nicc',c:1}, AG:{n:'K1ra',c:1}, WOL:{n:'Deryeon',c:0}, TE:{n:'LuoK1ng',c:0}, JDG:{n:'crownfisher',c:0}, AT:{n:'monk',c:0}, XLG:{n:'Lysoar',c:0}, KBG:{n:'Krst1Ng',c:0},
  FX:{n:'tuyz',c:0}, '2G':{n:'Brinks',c:0}, M80:{n:'Spaz',c:0}, BST:{n:'Melser',c:0},
};

// Comps reais mais usadas por mapa — VCT 2026 Stage 2 (Américas, EMEA, Pacífico e China), tiradas da VLR.gg
const REAL_COMPS = {"Haven": [{"a": ["cypher", "neon", "omen", "phoenix", "sova"], "n": 49, "pct": 29}, {"a": ["chamber", "neon", "omen", "phoenix", "sova"], "n": 17, "pct": 10}, {"a": ["cypher", "neon", "omen", "sova", "yoru"], "n": 10, "pct": 6}, {"a": ["killjoy", "neon", "omen", "sova", "viper"], "n": 9, "pct": 5}], "Summit": [{"a": ["chamber", "fade", "neon", "omen", "sage"], "n": 11, "pct": 7}, {"a": ["cypher", "neon", "omen", "raze", "skye"], "n": 8, "pct": 5}, {"a": ["brimstone", "cypher", "kayo", "neon", "sova"], "n": 6, "pct": 4}, {"a": ["chamber", "fade", "neon", "omen", "viper"], "n": 6, "pct": 4}], "Abyss": [{"a": ["cypher", "omen", "sova", "waylay", "yoru"], "n": 6, "pct": 17}, {"a": ["harbor", "omen", "sova", "waylay", "yoru"], "n": 4, "pct": 11}, {"a": ["astra", "harbor", "neon", "sova", "waylay"], "n": 3, "pct": 8}, {"a": ["astra", "harbor", "sova", "waylay", "yoru"], "n": 3, "pct": 8}], "Ascent": [{"a": ["cypher", "jett", "omen", "phoenix", "sova"], "n": 39, "pct": 22}, {"a": ["cypher", "jett", "kayo", "omen", "sova"], "n": 20, "pct": 11}, {"a": ["cypher", "neon", "omen", "phoenix", "sova"], "n": 20, "pct": 11}, {"a": ["cypher", "jett", "neon", "omen", "sova"], "n": 17, "pct": 10}], "Lotus": [{"a": ["fade", "omen", "raze", "viper", "vyse"], "n": 37, "pct": 21}, {"a": ["chamber", "fade", "neon", "omen", "viper"], "n": 18, "pct": 10}, {"a": ["cypher", "fade", "omen", "raze", "waylay"], "n": 11, "pct": 6}, {"a": ["cypher", "fade", "neon", "omen", "raze"], "n": 10, "pct": 6}], "Sunset": [{"a": ["cypher", "neon", "omen", "phoenix", "sova"], "n": 27, "pct": 13}, {"a": ["chamber", "fade", "neon", "omen", "sage"], "n": 20, "pct": 10}, {"a": ["cypher", "neon", "omen", "sage", "sova"], "n": 16, "pct": 8}, {"a": ["cypher", "kayo", "neon", "omen", "sova"], "n": 13, "pct": 6}], "Split": [{"a": ["fade", "neon", "omen", "phoenix", "viper"], "n": 42, "pct": 24}, {"a": ["jett", "omen", "raze", "skye", "viper"], "n": 23, "pct": 13}, {"a": ["neon", "omen", "skye", "viper", "waylay"], "n": 12, "pct": 7}, {"a": ["neon", "omen", "raze", "skye", "viper"], "n": 10, "pct": 6}], "Breeze": [{"a": ["harbor", "jett", "kayo", "sova", "viper"], "n": 21, "pct": 16}, {"a": ["cypher", "harbor", "neon", "phoenix", "sova"], "n": 18, "pct": 14}, {"a": ["harbor", "neon", "phoenix", "sova", "viper"], "n": 16, "pct": 12}, {"a": ["jett", "omen", "phoenix", "sova", "viper"], "n": 8, "pct": 6}]};

const AGENT_NAME = { kayo:'KAY/O' };
const agentName = a => AGENT_NAME[a] || a.charAt(0).toUpperCase() + a.slice(1);
