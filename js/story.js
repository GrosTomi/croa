/* ============ Croâ Défense : histoire et dialogues ============ */
"use strict";
// Chaque dialogue : liste de [personnage, texte]. {nom} = nom du héros.
const STORY = {
  /* ---- Monde 1 : le Marais ---- */
  prologue: [
    ["bulle", "{nom} ! {nom} ! Réveille-toi ! Regarde en bas !"],
    ["leo", "Euh… Bulle ? Pourquoi je vois mes pieds ?"],
    ["bulle", "Parce que tu en as ! Deux ! Non, quatre ! Tu as perdu ta queue de têtard : tu es une vraie grenouille !"],
    ["leo", "Une vraie grenouille… Je vais pouvoir sauter ! Attraper des mouches !"],
    ["bulle", "Euh… les mouches, elles arrivent un peu toutes seules, là."],
    ["bousier", "En avant, marche ! Ce marais est à nous !"],
    ["crapo", "Ils marchent droit sur le nid des têtards. Autrefois, je les aurais arrêtés… mais mes vieilles pattes sont fatiguées."],
    ["leo", "Alors je le ferai, Papi."],
    ["crapo", "Tu as des pattes depuis cinq minutes, petit."],
    ["leo", "Ça me laisse toute la journée pour apprendre."]
  ],
  /* ---- déblocages de l'accueil ---- */
  unl_shop: [["bulle", "Tu as gagné tes premiers galets brillants ! La Boutique vient d'ouvrir."],
    ["crapo", "On y trouve de nouvelles grenouilles, des améliorations et quelques chapeaux. Dépense bien tes galets, petit."]],
  unl_chest: [["crapo", "Tiens, un coffre est apparu au bord du marais !"],
    ["bulle", "Tu peux l'ouvrir une fois par jour. Et plus tu reviens de jours d'affilée, plus il est généreux !"]],
  unl_quests: [["bulle", "Les Défis sont ouverts ! Chaque jour et chaque semaine, de petites missions rapportent des galets."],
    ["bulle", "Le chiffre rose sur le bouton dit combien de récompenses t'attendent."]],
  unl_album: [["bulle", "J'ai commencé un Album des insectes ! Chaque nouvelle bestiole que tu manges y est notée."],
    ["crapo", "Connais ton ennemi, {nom}. L'Album dit ce que chaque insecte sait faire… et comment le battre."]],
  unl_profile: [["crapo", "Ton Profil est prêt. Choisis ton nom pour le classement et regarde tes exploits."],
    ["bulle", "Il y a aussi des tenues pour toi à gagner ! Un foulard, une cape… je veux te voir avec la couronne de nénuphar !"]],
  unl_daily: [["bulle", "Nouveau : le Niveau du jour ! Chaque jour, un terrain et une règle spéciale différents."],
    ["crapo", "Tout le monde joue le même niveau. Fais le meilleur score pour grimper au classement du jour."]],
  unl_season: [["crapo", "Tu as libéré le marais, {nom}. Je suis fier de toi."],
    ["crapo", "Chaque semaine commence une Saison : un niveau en mode sans fin, le même pour tous. Finis dans les 10 premiers pour gagner les Lauriers."]],
  unl_event: [["bulle", "Et le week-end, c'est la Nuit des lucioles ! Du vendredi au dimanche, un niveau de nuit tout illuminé."],
    ["bulle", "Tiens jusqu'à la vague 20 et tu gagneras une lanterne pour ta tenue !"]],
  w0_intro: [
    ["crapo", "Bon. Première leçon : on ne protège pas un marais tout seul."],
    ["crapo", "Les grenouilles du village vont t'aider. Place-les le long du ruisseau, elles mangeront les insectes au passage."]
  ],
  hero_intro: [["crapo", "{nom}, tu ne vas pas rester sur la berge ! Pose-toi toi-même sur un nénuphar : tu ne coûtes rien, et plus tu manges d'insectes, plus tu deviens fort."],
    ["bulle", "Et quand ton coin devient trop calme, touche-toi puis « Sauter » pour bondir sur un autre nénuphar !"]],
  pow_intro: [["crapo", "Le marais est avec toi, petit. En bas à droite, trois pouvoirs : la Grosse averse, ma fameuse Langue, et le Nénuphar express."],
    ["bulle", "Ils se rechargent tout seuls. Garde-les pour les moments difficiles !"]],
  tut_place: [["crapo", "Glisse une Rainette depuis le bas de l'écran jusqu'à une case qui s'allume, à côté du chemin."]],
  tut_launch: [["crapo", "Parfait ! Quand tu es prêt, appuie sur « Lancer la vague ». Les insectes vont suivre le chemin jusqu'au nid."]],
  tut_dew: [["bulle", "Chaque insecte mangé laisse des gouttes de rosée ! Avec la rosée, tu poses d'autres grenouilles."]],
  tut_upgrade: [["crapo", "Tu as assez de rosée. Touche une de tes grenouilles pour l'améliorer. Après 2 améliorations, tu choisiras une voie !"]],
  tut_early: [["crapo", "Astuce : lancer la vague suivante avant la fin de la vague en cours rapporte de la rosée en plus. Et le bouton ×2 accélère le jeu."]],
  tut_mini: [["bulle", "Oh là là, un énorme scarabée ! Les petits coups de langue lui font peu d'effet… vise-le avec plusieurs grenouilles !"]],
  l1_won: [["crapo", "Bravo, {nom} ! Le village est sauvé… pour aujourd'hui."], ["bulle", "Tu as gagné des galets brillants ! Dans la boutique, ils servent à débloquer d'autres grenouilles et des améliorations."]],
  l3_before: [["bulle", "Cette fois ils arrivent par deux ruisseaux à la fois !"], ["crapo", "Garde un œil sur l'endroit où les deux chemins se rejoignent : c'est là que tes grenouilles travailleront le plus."]],
  l5_before: [["leo", "Le chemin passe deux fois au même endroit, sur ce pont…"], ["crapo", "Une grenouille bien placée près du pont mangera sur les deux passages. Malin, non ?"]],
  l9_before: [["bulle", "La brume tombe… on n'y voit plus grand-chose."], ["crapo", "Tes grenouilles verront moins loin ce soir. Serre ta défense autour du chemin."]],
  w0_boss_before: [
    ["bousier", "HA ! C'est donc toi, le petit têtard qui embête mes troupes ?"],
    ["leo", "Je ne suis plus un têtard ! Et je ne te laisserai pas toucher au nid !"],
    ["bousier", "Je suis le GÉNÉRAL BOUSIER, commandant suprême de toute l'armée des insectes ! Tremble, grenouille !"],
    ["bulle", "Il est… vraiment gros. Et il a une médaille."]
  ],
  w0_boss_after: [
    ["bousier", "Impossible ! Battu par une grenouille de trois semaines !"],
    ["bousier", "Ce n'est pas fini ! Je reviendrai… et vous le regretterez !"],
    ["crapo", "Il s'enfuit vers la forêt. {nom}, tu ne trouves pas étrange que les insectes aient autant de courage, d'un coup ?"],
    ["leo", "Je vais le suivre. Je veux comprendre pourquoi ils nous attaquent."],
    ["bulle", "Je viens avec toi ! Bon… je reste dans ma flaque portable, mais je viens !"]
  ],
  /* ---- Monde 2 : la Forêt tropicale ---- */
  w1_intro: [
    ["bulle", "Waouh, que d'arbres ! Et que de… bzzzz… moustiques."],
    ["crapo", "(par la radio-coquillage) Attention, {nom} : dans la forêt, les volants passent par la canopée. Ils ne suivent pas le chemin !"],
    ["leo", "Les insectes ont l'air pressés. Comme s'ils fuyaient quelque chose…"]
  ],
  l13_before: [["crapo", "Méfie-toi des phasmes : ils ressemblent à des brindilles. Une Rainette « Yeux rouges » les repère pour toutes tes grenouilles."]],
  l15_before: [["bulle", "{nom}, regarde ! De drôles de morceaux de cire collés aux troncs… On dirait des alvéoles géantes."], ["leo", "Ce n'est pas le Général qui a fait ça. Il y a quelqu'un d'autre."]],
  l17_before: [["bulle", "Un nid de guêpes ! On ne pouvait pas passer par un autre chemin ?"]],
  w1_boss_before: [
    ["bulle", "Un frelon énorme fonce droit sur nous ! Il ne ressemble pas aux autres…"],
    ["leo", "Il porte la même cire que les alvéoles. C'est un éclaireur !"]
  ],
  w1_boss_after: [
    ["leo", "Le Grand Frelon s'est enfui vers l'est… vers les rizières."],
    ["crapo", "Les insectes de la forêt disent qu'une ombre bourdonnante les chasse de chez eux. Ils fuient tous dans la même direction : nos marais."],
    ["bulle", "Donc ils ne nous attaquent pas vraiment… ils ont peur ?"],
    ["leo", "Il faut trouver ce qui les fait fuir."]
  ],
  /* ---- Monde 3 : les Rizières ---- */
  w2_intro: [
    ["bulle", "Les rizières ! L'eau est toute calme… sauf que des milliers de fourmis arrivent."],
    ["leo", "Elles ont l'air épuisées. Elles marchent sans s'arrêter, en rangs serrés."],
    ["crapo", "Les nuées seront énormes ici. Pense aux grenouilles qui frappent en zone !"]
  ],
  l23_before: [["bulle", "Des chenilles ! Elles sont mignonnes, non ?"], ["crapo", "Mignonnes, mais à mi-chemin elles deviennent des papillons. Garde des défenses anti-volants plus bas !"]],
  l25_before: [["leo", "Je n'ai jamais vu autant de fourmis…"], ["bulle", "Moi je n'ai jamais vu autant de quoi que ce soit."]],
  w2_boss_before: [
    ["bousier", "TOI ! Encore toi ! Cette fois, j'ai amené TOUTE mon armée !"],
    ["leo", "Général, pourquoi tes soldats ont-ils l'air si effrayés ?"],
    ["bousier", "Silence ! Mes soldats n'ont peur de RIEN ! … Presque rien."]
  ],
  w2_boss_after: [
    ["bousier", "D'accord, d'accord ! J'abandonne ! Je… je ne suis pas vraiment le chef."],
    ["bousier", "C'est la REINE FRELON. Elle nous chasse de nos terres et nous oblige à envahir les marais. Celui qui refuse… finit dans sa ruche."],
    ["leo", "Elle vous pousse devant elle pour vider les marais… et les prendre ensuite !"],
    ["bousier", "Sa ruche est au fond de la grande grotte. Personne n'en est jamais revenu."],
    ["leo", "Alors je serai le premier."],
    ["bulle", "… Nous. Nous serons les premiers. Je suis toujours là, hein."]
  ],
  /* ---- Monde 4 : la Grotte ---- */
  w3_intro: [
    ["bulle", "Il fait tout noir… et ça sent la cire."],
    ["crapo", "Dans les tunnels, les insectes passent sous terre. Seul un Pélobate peut les attraper là-dessous."],
    ["leo", "Les champignons lumineux aideront mes grenouilles à voir plus loin. Allons-y."]
  ],
  l38_before: [["bulle", "Les murs sont couverts d'alvéoles… et elles bougent !"], ["leo", "Des guêpes soldats. On approche de la Reine."]],
  w3_boss_before: [
    ["reine", "Bzzz… Une grenouille. Dans MA ruche. Comme c'est amusant."],
    ["leo", "Reine Frelon ! Laisse les insectes rentrer chez eux et quitte nos marais !"],
    ["reine", "Les marais seront à moi, petite chose. Les insectes ne sont que mes balais : ils nettoient le chemin devant moi."],
    ["reine", "Mes soldats, à l'attaque ! Écrasez ce têtard prétentieux !"],
    ["crapo", "{nom}… tout le village compte sur toi. Je suis fier de toi, quoi qu'il arrive."]
  ],
  w3_boss_after: [
    ["reine", "Non… NON ! Ma ruche… mon royaume…"],
    ["bousier", "Elle s'envole ! Elle s'en va pour de bon ! Les gars, on est LIBRES !"],
    ["bulle", "{nom}, tu l'as fait ! Tu as vraiment fait ça !"],
    ["crapo", "Les insectes rentrent chez eux, les têtards sont en sécurité… et le marais a un nouveau gardien."],
    ["leo", "Ce n'est pas fini, Papi. Il y aura toujours des nids à protéger."],
    ["bulle", "Le mode sans fin est là pour ça ! Euh… je ne sais pas pourquoi j'ai dit ça."]
  ]
};
const LEVEL_STORY = { 0: { before: "w0_intro", after: "l1_won" }, 2: { before: "l3_before" }, 4: { before: "l5_before" }, 8: { before: "l9_before" },
  9: { before: "w0_boss_before", after: "w0_boss_after" }, 10: { before: "w1_intro" }, 12: { before: "l13_before" }, 14: { before: "l15_before" }, 16: { before: "l17_before" },
  19: { before: "w1_boss_before", after: "w1_boss_after" }, 20: { before: "w2_intro" }, 22: { before: "l23_before" }, 24: { before: "l25_before" },
  29: { before: "w2_boss_before", after: "w2_boss_after" }, 30: { before: "w3_intro" }, 37: { before: "l38_before" }, 39: { before: "w3_boss_before", after: "w3_boss_after" } };
// petites phrases pendant les niveaux de chef
const BOSS_TAUNTS = { bousier: ["Mes troupes sont invincibles !", "Vous allez voir ce que vous allez voir !", "En avant, marche !"], frelon: ["Bzzz… La Reine sera contente.", "Trop lent, grenouille !"], reine: ["Inclinez-vous devant votre Reine !", "Soldats ! Protégez-moi !", "Ce marais est à MOI !"] };
