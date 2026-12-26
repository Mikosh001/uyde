'use strict'
function entryView() {
  const [first, second] = tr('heading').split('~')
  const resume = db.homes
    .map((o, i) =>
      !i || remote ? '' : detail('resume:' + i, sym('house'), homeName(o), person(o.user, o)),
    )
    .join('')
  return `<section class="welcome">
   <div class="villa" aria-hidden="true">
     <img fetchpriority="high" src="${db.winter ? artFiles.winter : artFiles.entry}" alt="" draggable="false">
     <span class="glint g1"></span><span class="glint g2"></span><span class="glint g3"></span>
   </div>
   <div class="welcome-copy">
     <h1>${first}<br><span>${second}</span></h1>
     <p>${tr('intro')}</p>
     <div class="actions">
       ${btn('homeadd', icon('plus', 21) + tr('newhouse'), 'primary')}
       ${btn('join', icon('key', 21) + tr('joinCode'), 'secondary')}
     </div>
     ${remote ? '' : btn('demo', tr('demolink') + icon('arrow', 18), 'text try')}
     ${resume ? `<div class="resumes"><b>${tr('return')}</b>${resume}</div>` : ''}
   </div>
 </section>`
}

function enter(index) {
  db.active = index
  db.signedIn = true
  save()
  navigate('main')
}

function groupModal(k) {
  const join = k === 'join',
    add = k === 'homeadd',
    edit = k === 'homeedit',
    profile = k === 'profileEdit'
  const codeField = join
    ? `<label>${tr('invite')}<input name="code" required maxlength="16" placeholder="UYD247" autocapitalize="characters" autocomplete="off"></label>${remote ? '' : '<small>' + tr('sharehint') + '</small>'}`
    : ''
  const nick = edit
    ? ''
    : `<label>${tr(k === 'member' ? 'memberName' : 'yourname')}<input name="nick" required maxlength="24" value="${profile ? person(h.user) : ''}" autocomplete="off"></label>`
  const heading = tr(join ? 'joinCode' : add ? 'newhouse' : edit ? 'edit' : profile ? 'profile' : 'member')
  modal(
    heading,
    nick + (edit || add ? nameField('hname', edit ? h.title || tr('our') : '', 32) : '') + codeField,
    async (d) => {
      if ((!edit && !d.nick) || ((add || edit) && !d.title)) return tr('invalidName')
      if (remote) {
        const action = add
          ? ['/homes', 'POST', { title: d.title, name: d.nick }]
          : join
            ? ['/homes/join', 'POST', { code: d.code.toUpperCase(), name: d.nick }]
            : [
                '/homes/current',
                'PATCH',
                edit ? { title: d.title } : profile ? { name: d.nick } : { addMember: d.nick },
              ]
        return syncWrite(...action, true)
      }
      const target = join ? db.homes.findIndex((o) => o.code === d.code.toUpperCase()) : db.active
      if (target < 0) return tr('wrong')
      const home = db.homes[target]
      if (
        !add &&
        !edit &&
        home.members.some(
          (s, i) =>
            !(profile && home.user === i) &&
            (s || tr(['me', 'as', 'be'][i])).toLocaleLowerCase() === d.nick.toLocaleLowerCase(),
        )
      )
        return tr('same')
      if (add) {
        let code
        do {
          code = 'UY' + Math.floor(1000 + Math.random() * 9000)
        } while (db.homes.some((o) => o.code === code))
        db.homes.push({
          code,
          title: d.title,
          user: 0,
          next: 1,
          members: [d.nick],
          tasks: [],
          history: [],
          expenses: [],
          items: [],
        })
        enter(db.homes.length - 1)
      } else if (join) {
        home.user = home.members.push(d.nick) - 1
        enter(target)
      } else {
        change(() => {
          if (edit) home.title = d.title
          else if (profile) home.members[home.user] = d.nick
          else home.members.push(d.nick)
        }, 'houseSaved')
      }
    },
    join ? 'joinbtn' : add ? 'newhouse' : 'save',
  )
}

function members() {
  return h.members
    .map((_, i) =>
      detail(
        'profile:' + i,
        pic(i),
        person(i),
        i === h.user ? tr('mystatus') : '',
        i === h.user ? icon('edit', 17) : chev,
      ),
    )
    .join('')
}

function profileModal(i) {
  if (i === h.user) return groupModal('profileEdit')
  const assigned = tasks().filter((o) => o.owner === i)
  modal(
    person(i),
    `<div class="line">${pic(i)}<b class="grow">${tr('bal')}</b><strong>${net(ledger()[i])}</strong></div><h2>${tr('chores')}</h2>` +
      (assigned
        .map(
          (o) =>
            `<div class="line">${taskIcon(o)}<b class="grow">${txt(o)}</b><small>${due(o)}</small></div>`,
        )
        .join('') || empty()),
  )
}
