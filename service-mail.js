
'use strict';

window.ServiceMail=(()=>{
  const AID_PRICE=300, BONUS=180, PAUSE=15, STRIKE=45;
  const roles={
    dispatch:'Régulation', mechanic:'Chef mécanicien', neighborhood:'Comité local',
    mayor:'Mairie', expansion:'Mairie', union:'Syndicat'
  };

  function send(game,type,details={}) {
    const mail=game.mail;
    const message={id:mail.next++,type,time:game.time,read:false,reply:'',...details};
    mail.messages.unshift(message);
    if (mail.messages.length>28) {
      for (let i=mail.messages.length-1;i>=0;i--) {
        if (mail.messages[i].pending) continue;
        mail.messages.splice(i,1);
        break;
      }
    }
    return message;
  }

  function prepare(game) {
    if (game.mail) return;
    game.mail={messages:[],next:1,reported:{},mayorSent:false,complaintAfter:24,
      unionAfter:36,priorityUntil:0,priorityBin:null,stop:null};
    send(game,'dispatch');
  }

  function offerExpansion(game) {
    if (game.sectorService && !game.sectorService.lecourbeOpen) send(game,'expansion');
  }

  function stop(game,kind,span) {
    game.mail.stop={kind,until:game.time+span};
  }

  function finish(message,reply) {
    message.pending=false;
    message.reply=reply;
  }

  function strike(game,message,expired=false) {
    stop(game,'grève',STRIKE);
    finish(message,(expired?'Le délai est passé. ':'')+
      'Le syndicat annonce une grève d’1 h 30. Les trajets déjà engagés se terminent.');
  }

  function advance(game) {
    const mail=game.mail, now=game.time, added=[];
    if (mail.stop && now>=mail.stop.until) {
      send(game,'resume',{previousStop:mail.stop.kind});
      mail.stop=null;
      added.push('Régulation');
    }
    for (const message of mail.messages) {
      if (!message.pending || message.due==null || now<message.due) continue;
      if (message.type==='union') {
        strike(game,message,true);
        added.push('Syndicat · grève');
      } else {
        finish(message,'La mairie a réaffecté ce financement. L’offre a expiré.');
      }
    }
    game.trucks.forEach((truck,index)=>{
      if (truck.condition>=35) delete mail.reported[index];
      if (truck.condition>=30 || mail.reported[index]) return;
      mail.reported[index]=true;
      send(game,'mechanic',{truck:index,condition:Math.floor(truck.condition)});
      added.push(roles.mechanic);
    });

    if (now>=18 && !mail.mayorSent && game.trucks.length<5) {
      mail.mayorSent=true;
      send(game,'mayor',{pending:true,due:now+150});
      added.push(roles.mayor);
    }
    if (now>=mail.complaintAfter && !mail.messages.some(item=>item.type==='neighborhood' && item.pending)) {
      const bins=game.bins.map((bin,i)=>({i,amount:bin.amount})).filter(bin=>bin.amount>=90);
      if (bins.length>=3) {
        const {i}=bins.sort((a,b)=>b.amount-a.amount)[0];
        send(game,'neighborhood',{bin:i,pending:true});
        mail.complaintAfter=now+145;
        added.push(roles.neighborhood);
      }
    }
    if (now>=mail.unionAfter && game.collected>=100 && !mail.stop &&
        !mail.messages.some(item=>item.type==='union' && item.pending)) {
      send(game,'union',{pending:true,due:now+78});
      mail.unionAfter=now+220;
      added.push(roles.union);
    }
    return added;
  }

  function blocked(game) {
    return Boolean(game.mail?.stop && game.time<game.mail.stop.until);
  }

  function givesPriority(game,bin,near) {
    return game.time<game.mail.priorityUntil && bin.amount>=75 && near;
  }

  function describe(game,message) {
    const sender=roles[message.type] || roles.dispatch;
    if (message.type==='mechanic') return {sender,title:'Camion '+(message.truck+1)+' sous les 30 %',
      text:'Son état est tombé à '+message.condition+' %. Une révision limiterait le risque de panne.',
      actions:[{id:'garage',label:'Ouvrir le garage'}]};
    if (message.type==='neighborhood') return {sender,title:'Des poubelles débordent',
      text:'Plusieurs bacs sont pleins, dont le bac '+(message.bin+1)+'. Les habitants demandent une tournée plus rapide.',
      actions:[{id:'priority',label:'Prioriser pendant 1 h'},{id:'map',label:'Voir le bac'},{id:'later',label:'Garder les tournées'}]};
    if (message.type==='expansion') return {sender,title:'Étendre la collecte à Lecourbe',
      text:'Lecourbe peut être desservi depuis le dépôt de Convention. La mairie versera 240 € si le service vide cinq bacs différents après l’ouverture.',
      actions:[{id:'sectors',label:'Voir les secteurs'}]};
    if (message.type==='mayor') return {sender,title:'Un camion cofinancé',
      text:'La mairie propose de payer 600 € sur les 900 € du camion. Il te restera 300 € à payer. Il faudra lui affecter une équipe et prévoir son entretien.',
      actions:[{id:'accept',label:'Accepter · 300 €',disabled:game.budget<AID_PRICE || game.trucks.length>=5 || game.happy<=0},
        {id:'decline',label:'Décliner'}]};
    if (message.type==='union') return {sender,title:'Préavis de grève',
      text:'Les équipes demandent une pause exceptionnelle de 30 min ou une prime. Faute d’accord, elles arrêteront les nouveaux départs pendant 1 h 30.',
      actions:[{id:'pause',label:'Accorder 30 min de pause'},{id:'bonus',label:'Verser 180 €',disabled:game.budget<BONUS || game.happy<=0},
        {id:'strike',label:'Refuser'}]};
    if (message.type==='resume') return {sender,title:'Les tournées reprennent',
      text:'La '+message.previousStop+' est terminée. Les équipes de service peuvent repartir.',actions:[]};
    return {sender,title:'Prise de service',text:'Ici, tu recevras les alertes et les demandes du quartier. Quand une réponse change la partie, ses effets sont indiqués avant de choisir.',actions:[]};
  }

  function respond(game,message,choice,payTruck,post) {
    if (message.due!=null && game.time>=message.due) return false;
    if (choice==='garage' && message.type==='mechanic') return true;
    if (choice==='sectors' && message.type==='expansion') return true;
    if (choice==='map' && message.type==='neighborhood') return true;
    if (!message.pending) return false;
    if (!describe(game,message).actions.some(action=>action.id===choice && !action.disabled)) return false;
    if (message.type==='neighborhood') {
      if (choice==='priority') {
        game.mail.priorityUntil=game.time+30;
        game.mail.priorityBin=message.bin;
        finish(message,'Le comité prend note : les bacs urgents de ce secteur seront prioritaires pendant 1 h de jeu.');
      } else finish(message,'Le comité a reçu ta réponse. Les tournées restent programmées comme avant.');
    }
    if (message.type==='mayor') {
      if (choice==='accept' && !payTruck(AID_PRICE)) return false;
      finish(message, choice==='accept'?'La mairie a validé sa participation. Le camion est au dépôt, prêt à recevoir une équipe.':
        'La mairie a reçu ton refus. Le budget du service reste disponible.');
    }
    if (message.type==='union') {
      if (choice==='pause') {
        stop(game,'pause',PAUSE);
        finish(message,'Accord trouvé. Aucun nouveau départ de collecte pendant 30 minutes de jeu.');
      } else if (choice==='bonus') {
        post(BONUS);
        finish(message,'Prime versée. Le syndicat lève le préavis et les collectes continuent.');
      } else strike(game,message);
    }
    return true;
  }

  return {prepare,offerExpansion,advance,blocked,givesPriority,describe,respond};
})();
