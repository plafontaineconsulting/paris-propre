
'use strict';

window.ServiceMail=(()=>{
  const AID_PRICE=300, BONUS=180, PAUSE=15, STRIKE=45;
  const MESSAGE_GAP=30, UNLOCK_GAP=60;
  const roles={
    dispatch:'Régulation', mechanic:'Chef mécanicien', neighborhood:'Comité local',
    mayor:'Mairie', expansion:'Mairie', union:'Syndicat', strikeNotice:'Syndicat'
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
    mail.nextDelivery=game.time+MESSAGE_GAP;
    return message;
  }

  function prepare(game) {
    if (game.mail) {
      game.mail.queue ??= [];
      game.mail.nextDelivery ??= game.mail.messages.length?game.mail.messages[0].time+MESSAGE_GAP:game.time;
      return;
    }
    game.mail={messages:[],next:1,reported:{},mayorSent:false,complaintAfter:24,
      unionAfter:36,priorityUntil:0,priorityBin:null,stop:null,queue:[]};
    send(game,'dispatch');
  }

  function queue(game,type,details={}) {
    game.mail.queue.push({type,...details});
  }

  function offerExpansion(game) {
    if (game.sectorService && !game.sectorService.lecourbeOpen) queue(game,'expansion');
  }

  function quietAfterUnlock(game) {
    const mail=game.mail;
    mail.queue=mail.queue.filter(message=>message.type!=='expansion');
    mail.nextDelivery=Math.max(mail.nextDelivery,game.time+UNLOCK_GAP);
  }

  function hasPending(mail,type) {
    return mail.messages.some(item=>item.type===type && item.pending) ||
      mail.queue.some(item=>item.type===type);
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
    const mail=game.mail, now=game.time;
    if (mail.stop && now>=mail.stop.until) {
      queue(game,'resume',{previousStop:mail.stop.kind});
      mail.stop=null;
    }
    for (const message of mail.messages) {
      if (!message.pending || message.due==null || now<message.due) continue;
      if (message.type==='union') {
        strike(game,message,true);
        queue(game,'strikeNotice');
      } else {
        finish(message,'La mairie a réaffecté ce financement. L’offre a expiré.');
      }
    }
    game.trucks.forEach((truck,index)=>{
      if (truck.condition>=35) delete mail.reported[index];
      if (truck.condition>=30 || mail.reported[index]) return;
      mail.reported[index]=true;
      queue(game,'mechanic',{truck:index,condition:Math.floor(truck.condition)});
    });

    if (now>=18 && !mail.mayorSent && game.trucks.length<window.FleetBudget.limit(game)) {
      mail.mayorSent=true;
      queue(game,'mayor',{pending:true,responseWindow:150});
    }
    if (now>=mail.complaintAfter && !hasPending(mail,'neighborhood')) {
      const bins=game.bins.map((bin,i)=>({i,amount:bin.amount})).filter(bin=>bin.amount>=90);
      if (bins.length>=3) {
        const {i}=bins.sort((a,b)=>b.amount-a.amount)[0];
        queue(game,'neighborhood',{bin:i,pending:true});
        mail.complaintAfter=now+145;
      }
    }
    if (now>=mail.unionAfter && game.collected>=100 && !mail.stop &&
        !hasPending(mail,'union')) {
      queue(game,'union',{pending:true,responseWindow:78});
      mail.unionAfter=now+220;
    }
    if (now<mail.nextDelivery) return [];
    while (mail.queue.length) {
      const {type,responseWindow,...details}=mail.queue.shift();
      if (type==='mechanic' && game.trucks[details.truck].condition>=35) continue;
      if (type==='strikeNotice' && mail.stop?.kind!=='grève') continue;
      if (type==='resume' && mail.stop) continue;
      if (responseWindow) details.due=now+responseWindow;
      return [send(game,type,details)];
    }
    return [];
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
      actions:[{id:'priority',label:'Prioriser pendant 1 h',effect:'Les prochains départs automatiques favorisent les bacs proches. Aucun coût.'},
        {id:'later',label:'Garder les tournées',effect:'Les collectes continuent dans l’ordre habituel.'},{id:'map',label:'Voir le bac'}]};
    if (message.type==='expansion') return {sender,title:'Étendre la collecte à Lecourbe',
      text:'Si tu ouvres Lecourbe, 11 bacs rejoignent le service depuis le même dépôt. Tu choisis quels camions y affecter. La mairie verse 240 € après 5 bacs différents vidés. Tu peux aussi continuer à desservir Convention seule.',
      actions:[{id:'sectors',label:'Voir les secteurs'}]};
    if (message.type==='mayor') return {sender,title:'Un camion cofinancé',
      text:'La mairie couvre 600 € sur le prix du camion. L’offre expire à l’heure indiquée.',
      actions:[{id:'accept',label:'Accepter · 300 €',
          effect:'300 € débités maintenant, puis 54 €/h d’entretien. Le camion arrive au dépôt, prêt à recevoir une équipe.',
          disabled:game.budget<AID_PRICE || game.trucks.length>=window.FleetBudget.limit(game) || game.happy<=0},
        {id:'decline',label:'Décliner',effect:'Aucun achat ni dépense. Sans réponse, l’offre expire de la même façon.'}]};
    if (message.type==='union') return {sender,title:'Préavis de grève',
      text:'Les équipes demandent une pause ou une prime. Les camions déjà en route terminent leur trajet.',
      actions:[{id:'pause',label:'Accorder 30 min de pause',effect:'Aucun nouveau départ de collecte pendant 30 min de jeu. Aucun coût.'},
        {id:'bonus',label:'Verser 180 €',effect:'180 € débités maintenant. Les collectes continuent.',
          disabled:game.budget<BONUS || game.happy<=0},
        {id:'strike',label:'Refuser',effect:'Aucun nouveau départ pendant 1 h 30 de jeu. Même effet sans réponse.'}]};
    if (message.type==='strikeNotice') return {sender,title:'La grève commence',
      text:'Le délai est passé. Les nouveaux départs sont suspendus pendant 1 h 30 de jeu.',actions:[]};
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
    const action=describe(game,message).actions.find(option=>option.id===choice && !option.disabled);
    if (!action) return false;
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
    message.choice=action.label;
    message.answerTime=game.time;
    return true;
  }

  function contact(message) {
    return roles[message.type] || roles.dispatch;
  }

  return {prepare,offerExpansion,quietAfterUnlock,advance,blocked,givesPriority,describe,respond,contact};
})();
