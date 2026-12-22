import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Camera, ExternalLink, Gift, Pencil, Trash2 } from 'lucide-react';
import { Btn, CopyBtn, Input, Labeled, LinkLife, Note, sub } from '../ui';
import { useLang, useT } from '../../lib/i18n';
import { localPath } from '../../lib/lang';
import { useAccount } from '../../account/store';
import { giftPhoto, myGifts, myLists, shrinkPhoto, wishApi, wishError } from '../../lib/wishlists';
import { cleanLink, inOrder, readHash, setRank, shopOf, topMissing } from '../logic/wishlist';

const AMBER = { background: '#ffb224', color: '#0b0f19' };
const small = 'px-3 py-1.5 rounded-full text-xs text-white inline-flex items-center gap-1.5 disabled:opacity-40';

const pageUrl = () => window.location.origin + window.location.pathname;
const setHash = (hash) => window.history.replaceState(null, '', window.location.pathname + hash);

/** Runs something that can fail, one thing at a time, and shows what went wrong. */
const useTask = () => {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (work) => {
    setBusy(true); setError('');
    try { return await work(); } catch (e) { setError(wishError(e.message, t)); return undefined; } finally { setBusy(false); }
  };
  return { busy, error, run };
};
const Problem = ({ text }) => (text ? <p className="text-red-300 text-sm" role="alert" data-testid="wish-error">{text}</p> : null);

/* ================= One gift ================= */

const Photo = ({ list, gift }) => {
  const t = useT();
  if (!gift.photo) return <span className="flex-none w-20 h-20 sm:w-32 sm:h-32 rounded-xl grid place-items-center text-white text-opacity-40" style={sub} aria-hidden="true"><Gift className="w-8 h-8" /></span>;
  const src = giftPhoto(list.id, gift.photo);
  return (
    <a className="flex-none" href={src} target="_blank" rel="noopener noreferrer" aria-label={t(`Large photo of ${gift.name}`, `Grote foto van ${gift.name}`)}>
      <img src={src} alt="" loading="lazy" className="w-20 h-20 sm:w-32 sm:h-32 rounded-xl object-cover" style={{ background: '#fff' }} />
    </a>
  );
};

const Card = ({ list, gift, dim, children }) => {
  const t = useT();
  const rank = list.top.indexOf(gift.id);
  return (
    <li className="rounded-2xl p-3 sm:p-4 flex gap-3 sm:gap-4" style={rank >= 0 ? { ...sub, border: '2px solid #ffb224' } : sub} data-testid="wish-gift">
      <div style={dim ? { opacity: 0.5 } : undefined}><Photo list={list} gift={gift} /></div>
      <div className="min-w-0 flex-1 space-y-2">
        {rank >= 0 && <p className="inline-block px-3 py-1 rounded-full text-xs font-semibold" style={AMBER} data-testid="wish-rank">{t(`Top 3: number ${rank + 1}`, `Top 3: nummer ${rank + 1}`)}</p>}
        <p className="text-white font-semibold break-words">{gift.name}{gift.price && <> <span className="font-normal text-opacity-70 text-white whitespace-nowrap">{gift.price}</span></>}</p>
        {gift.note && <p className="text-sm text-white text-opacity-70 break-words">{gift.note}</p>}
        {gift.link && (
          <a className={`${small} font-semibold max-w-full`} style={AMBER} href={gift.link} target="_blank" rel="noopener noreferrer nofollow ugc" data-testid="wish-shop">
            <ExternalLink className="flex-none w-3.5 h-3.5" aria-hidden="true" /> <span className="min-w-0" style={{ overflowWrap: 'anywhere' }}>{t(`Buy at ${shopOf(gift.link)}`, `Kopen bij ${shopOf(gift.link)}`)}</span>
          </a>
        )}
        {children}
      </div>
    </li>
  );
};

/* ================= The list of whoever made it ================= */

const EMPTY = { name: '', link: '', price: '', note: '' };

const GiftForm = ({ start = EMPTY, photo, action, onSave, onCancel }) => {
  const t = useT();
  const { busy, error, run } = useTask();
  const [f, setF] = useState(() => ({ name: start.name, link: start.link, price: start.price, note: start.note }));
  const [picked, setPicked] = useState(null);
  const [gone, setGone] = useState(false);
  const preview = useMemo(() => (picked ? URL.createObjectURL(picked) : null), [picked]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  const save = (e) => {
    e.preventDefault();
    run(async () => {
      const link = cleanLink(f.link);
      if (link === null) throw new Error('bad_link');
      await onSave({ ...f, link }, picked, gone);
      setF(EMPTY); setPicked(null); setGone(false);
    });
  };
  const pick = (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) run(async () => { setPicked(await shrinkPhoto(file)); setGone(false); });
  };
  const shown = preview || (!gone && photo);
  return (
    <form onSubmit={save} className="space-y-4" data-testid="wish-form">
      <div className="flex flex-wrap items-center gap-4">
        <label className="relative w-28 h-28 rounded-xl grid place-items-center cursor-pointer overflow-hidden focus-within:ring-2 focus-within:ring-[#8ab4f8]" style={sub}>
          {shown ? <img src={shown} alt={t('Chosen photo', 'Gekozen foto')} className="w-full h-full object-cover" /> : <span className="text-white text-opacity-70 text-xs text-center grid justify-items-center gap-2"><Camera className="w-6 h-6" aria-hidden="true" />{t('Add a photo', 'Foto toevoegen')}</span>}
          <input type="file" accept="image/*" onChange={pick} disabled={busy} className="absolute inset-0 opacity-0 cursor-pointer" aria-label={t('Photo of the gift', 'Foto van het cadeau')} data-testid="wish-photo" />
        </label>
        {shown && <button type="button" className={small} style={sub} onClick={() => { setPicked(null); setGone(true); }}>{t('Remove photo', 'Foto weghalen')}</button>}
      </div>
      <Labeled label={t('What would you like?', 'Wat wil je graag?')}><Input value={f.name} onChange={set('name')} maxLength={120} placeholder={t('Red headphones', 'Rode koptelefoon')} testid="wish-name" /></Labeled>
      <Labeled label={t('Link to buy it (optional)', 'Link om het te kopen (mag leeg)')}><Input value={f.link} onChange={set('link')} maxLength={2000} placeholder="https://" testid="wish-link" /></Labeled>
      <div className="grid sm:grid-cols-2 gap-4">
        <Labeled label={t('Price (optional)', 'Prijs (mag leeg)')}><Input value={f.price} onChange={set('price')} maxLength={30} placeholder="€ 25" testid="wish-price" /></Labeled>
        <Labeled label={t('Size, colour or other note (optional)', 'Maat, kleur of andere uitleg (mag leeg)')}><Input value={f.note} onChange={set('note')} maxLength={300} testid="wish-note" /></Labeled>
      </div>
      <Problem text={error} />
      <div className="flex flex-wrap gap-2">
        <Btn type="submit" disabled={busy || !f.name.trim()} testid="wish-save">{action}</Btn>
        {onCancel && <Btn variant="secondary" onClick={onCancel}>{t('Cancel', 'Annuleren')}</Btn>}
      </div>
    </form>
  );
};

const Share = ({ list, account, busy, onKeep }) => {
  const t = useT();
  const lang = useLang();
  const missing = topMissing(list);
  const link = `${pageUrl()}#list=${list.id}`;
  const message = `${list.title}: ${link}`;
  return (
    <section className="rounded-2xl p-5 space-y-3" style={sub} data-testid="wish-share">
      <h2 className="text-lg font-semibold text-white">{t('Share your list', 'Deel je lijst')}</h2>
      {!list.items.length ? <Note>{t('Add your first wish. After that you get a link for family and friends.', 'Voeg je eerste wens toe. Daarna krijg je een link voor familie en vrienden.')}</Note>
        : missing > 0 ? (
          <p className="text-sm" style={{ color: '#ffb224' }} data-testid="wish-top-missing">
            {list.items.length < 3
              ? t('First say what you want most: press 1, 2 or 3 at your wishes. Then you get the link.', 'Zeg eerst wat je het liefst wilt: druk bij je wensen op 1, 2 of 3. Daarna krijg je de link.')
              : t(`First make your top 3: press 1, 2 or 3 at what you want most. ${missing} to go, then you get the link.`, `Maak eerst je top 3: druk op 1, 2 of 3 bij wat je het liefst wilt. Nog ${missing} te gaan, daarna krijg je de link.`)}
          </p>
        ) : (
          <>
            <Note>{t('Whoever has this link sees your list and can mark what they will give. You will not see that here, so it stays a surprise.', 'Wie deze link heeft, ziet je lijst en kan aanduiden wat hij geeft. Jij ziet dat hier niet, zo blijft het een verrassing.')}</Note>
            <Input value={link} label={t('Link to your list', 'Link naar je lijst')} testid="wish-share-link" />
            <div className="flex flex-wrap gap-2">
              <CopyBtn text={link} label={t('Copy link', 'Kopieer link')} testid="wish-copy" />
              <a className={small} style={sub} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(message)}`}>WhatsApp</a>
              <a className={small} style={sub} href={`mailto:?subject=${encodeURIComponent(list.title)}&body=${encodeURIComponent(message)}`}>{t('E-mail', 'E-mail')}</a>
            </div>
            <LinkLife until={list.expires_at}>
              <p>{list.keep_years === 1
                ? t('Every time you open your list yourself, the year starts again.', 'Telkens als je je lijst zelf opent, begint het jaar opnieuw.')
                : t('Every time you open your list yourself, the two years start again.', 'Telkens als je je lijst zelf opent, beginnen de twee jaar opnieuw.')}</p>
              {list.keep_years === 1 && (
                <p data-testid="wish-longer">
                  {t('In an account the link works for two years instead of one.', 'In een account werkt de link twee jaar in plaats van één.')}{' '}
                  {account
                    ? <button type="button" className="underline text-white" disabled={busy} onClick={onKeep} data-testid="wish-longer-keep">{t('Keep in my account', 'Bewaar in mijn account')}</button>
                    : <Link className="underline text-white" href={localPath(lang, '/account')}>{t('Sign in or create an account', 'Meld je aan of maak een account')}</Link>}
                </p>
              )}
            </LinkLife>
          </>
        )}
    </section>
  );
};

const Mine = ({ list, listKey, onList, onClose }) => {
  const t = useT();
  const lang = useLang();
  const account = useAccount();
  const { busy, error, run } = useTask();
  const [edit, setEdit] = useState(null); // the id of a gift, or 'title'
  const [info, setInfo] = useState(null);
  const [sure, setSure] = useState(null);
  const ask = (method, path = '', body) => wishApi(method, `/${list.id}${path}`, { body, key: listKey });
  const change = (...args) => run(async () => onList(await ask(...args)));

  const savePhoto = async (id, photo, gone) => {
    if (photo) onList(await ask('PUT', `/items/${id}/photo`, photo));
    else if (gone) onList(await ask('DELETE', `/items/${id}/photo`));
  };
  // The gift itself is saved by then, so a photo that fails is told next to the list
  const add = async (gift, photo) => {
    const r = await ask('POST', '/items', gift);
    onList(r.list);
    if (photo) await run(() => savePhoto(r.item, photo));
  };
  const update = (id) => async (gift, photo, gone) => {
    onList(await ask('PUT', `/items/${id}`, gift));
    await savePhoto(id, photo, gone);
    setEdit(null);
  };
  const saveInfo = (e) => {
    e.preventDefault();
    run(async () => { onList(await ask('PUT', '', info)); setEdit(null); });
  };
  const remove = (what, work) => (sure === what ? (setSure(null), work()) : setSure(what));

  return (
    <div className="space-y-6">
      {edit === 'title' ? (
        <form onSubmit={saveInfo} className="space-y-4">
          <Labeled label={t('Name of the list', 'Naam van de lijst')}><Input value={info.title} onChange={(v) => setInfo({ ...info, title: v })} maxLength={80} testid="wish-title-edit" /></Labeled>
          <Labeled label={t('A word for who gives (optional)', 'Een woordje voor wie geeft (mag leeg)')}><Input value={info.note} onChange={(v) => setInfo({ ...info, note: v })} maxLength={500} /></Labeled>
          <div className="flex flex-wrap gap-2"><Btn type="submit" disabled={busy || !info.title.trim()}>{t('Save', 'Bewaren')}</Btn><Btn variant="secondary" onClick={() => setEdit(null)}>{t('Cancel', 'Annuleren')}</Btn></div>
        </form>
      ) : (
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-white break-words" data-testid="wish-title">{list.title}</h2>
          {list.note && <p className="text-white text-opacity-70 break-words">{list.note}</p>}
          <button type="button" className={small} style={sub} onClick={() => { setInfo({ title: list.title, note: list.note }); setEdit('title'); }}><Pencil className="w-3.5 h-3.5" aria-hidden="true" /> {t('Change name', 'Naam wijzigen')}</button>
        </div>
      )}

      <Share list={list} account={account} busy={busy} onKeep={() => change('POST', '/account')} />
      <Problem text={error} />

      {list.items.length > 0 && (
        <ul className="space-y-3" data-testid="wish-gifts">
          {inOrder(list).map((gift) => (edit === gift.id ? (
            <li key={gift.id} className="rounded-2xl p-4" style={sub}>
              <GiftForm start={gift} photo={gift.photo && giftPhoto(list.id, gift.photo)} action={t('Save', 'Bewaren')} onSave={update(gift.id)} onCancel={() => setEdit(null)} />
            </li>
          ) : (
            <Card key={gift.id} list={list} gift={gift}>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span role="group" aria-label={t(`Place of ${gift.name} in your top 3`, `Plaats van ${gift.name} in je top 3`)} className="inline-flex items-center gap-1.5">
                  <span className="text-xs text-white text-opacity-70 mr-1">Top 3</span>
                  {[0, 1, 2].map((r) => {
                    const on = list.top[r] === gift.id;
                    return <button key={r} type="button" disabled={busy || r > list.top.length - (list.top.includes(gift.id) ? 1 : 0)} aria-pressed={on} onClick={() => change('PUT', '/top', { top: setRank(list.top, gift.id, r) })} className="w-9 h-9 rounded-full text-sm font-semibold text-white disabled:opacity-40" style={on ? AMBER : sub} data-testid={`wish-rank-${r + 1}`}>{r + 1}</button>;
                  })}
                </span>
                <button type="button" className={small} style={sub} onClick={() => setEdit(gift.id)} data-testid="wish-edit"><Pencil className="w-3.5 h-3.5" aria-hidden="true" /> {t('Change', 'Wijzigen')}</button>
                <button type="button" className={small} style={sub} disabled={busy} onClick={() => remove(gift.id, () => change('DELETE', `/items/${gift.id}`))} data-testid="wish-delete"><Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> {sure === gift.id ? t('Click again to delete', 'Klik nog eens om te wissen') : t('Delete', 'Verwijderen')}</button>
              </div>
            </Card>
          )))}
        </ul>
      )}

      <section className="rounded-2xl p-5 space-y-4" style={sub}>
        <h2 className="text-lg font-semibold text-white">{t('Add a wish', 'Wens toevoegen')}</h2>
        <GiftForm action={t('Add to my list', 'Zet op mijn lijst')} onSave={add} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">{t('Find your list again', 'Je lijst terugvinden')}</h2>
        {list.in_account ? <Note>{t('This list is in your account, so you find it on all your devices.', 'Deze lijst staat in je account, dus je vindt ze terug op al je toestellen.')}</Note> : (
          <>
            <Note>{t('This browser remembers your list. To change it on another device as well, open this private link there. Do not share it: whoever has it can change your list. It works as long as your list exists.', 'Deze browser onthoudt je lijst. Wil je ze ook op een ander toestel aanpassen, open dan daar deze privélink. Deel hem niet: wie hem heeft, kan je lijst wijzigen. Hij werkt zolang je lijst bestaat.')}</Note>
            <div className="flex flex-wrap items-center gap-2">
              <CopyBtn text={`${pageUrl()}#edit=${list.id}.${listKey}`} label={t('Copy private link', 'Kopieer privélink')} testid="wish-copy-edit" />
              {account
                ? <button type="button" className={small} style={sub} disabled={busy} onClick={() => change('POST', '/account')} data-testid="wish-to-account">{t('Keep in my account', 'Bewaar in mijn account')}</button>
                : <Link className={small} style={sub} href={localPath(lang, '/account')}>{t('Or sign in and keep it in an account', 'Of meld je aan en bewaar ze in een account')}</Link>}
            </div>
          </>
        )}
        <div className="flex flex-wrap gap-2">
          <Btn variant="secondary" onClick={onClose} testid="wish-all">{t('All my lists', 'Al mijn lijsten')}</Btn>
          <Btn variant="secondary" disabled={busy} onClick={() => remove('list', () => run(async () => { await ask('DELETE'); myLists.set(list.id, null); onClose(); }))} testid="wish-delete-list">{sure === 'list' ? t('Click again to delete the whole list', 'Klik nog eens om de hele lijst te wissen') : t('Delete list', 'Lijst verwijderen')}</Btn>
        </div>
      </section>
    </div>
  );
};

/* ================= What family and friends see ================= */

const Give = ({ list, gift, onList, onReload }) => {
  const t = useT();
  const { busy, error, run } = useTask();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const token = myGifts.all()[gift.id];
  const path = `/${list.id}/items/${gift.id}`;
  const take = (e) => {
    e.preventDefault();
    run(async () => {
      try {
        const r = await wishApi('POST', `${path}/claim`, { body: { name } });
        myGifts.set(gift.id, r.token);
        setOpen(false);
        onList(r.list);
      } catch (err) {
        if (err.message === 'taken') onReload();
        throw err;
      }
    });
  };
  const free = () => run(async () => {
    const next = await wishApi('POST', `${path}/unclaim`, { body: { token } });
    myGifts.set(gift.id, null);
    onList(next);
  });
  return (
    <div className="space-y-2 pt-1">
      {gift.removed && <p className="text-sm" style={{ color: '#ffb224' }}>{t('This wish was taken off the list after it was chosen.', 'Deze wens is van de lijst gehaald nadat ze gekozen was.')}</p>}
      {gift.taken && token ? (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-green-300" data-testid="wish-mine">{t('You give this', 'Jij geeft dit')}</p>
          <button type="button" className={small} style={sub} disabled={busy} onClick={free} data-testid="wish-free">{t('I will not give this after all', 'Toch niet')}</button>
        </div>
      ) : gift.taken ? <p className="text-sm text-white text-opacity-70 break-words" data-testid="wish-taken">{gift.taken.by ? t(`Already chosen by ${gift.taken.by}`, `Al gekozen door ${gift.taken.by}`) : t('Already chosen by someone', 'Al gekozen door iemand')}</p>
        : open ? (
          <form onSubmit={take} className="space-y-2">
            <Labeled label={t('Your name, for the other givers (optional)', 'Je naam, voor de andere gevers (mag leeg)')}><Input value={name} onChange={setName} maxLength={60} testid="wish-giver" /></Labeled>
            <div className="flex flex-wrap gap-2"><Btn type="submit" disabled={busy} testid="wish-take">{t('Yes, I give this', 'Ja, ik geef dit')}</Btn><Btn variant="secondary" onClick={() => setOpen(false)}>{t('Cancel', 'Annuleren')}</Btn></div>
          </form>
        ) : <button type="button" className={small} style={{ ...sub, fontWeight: 600 }} onClick={() => setOpen(true)} data-testid="wish-give"><Gift className="w-3.5 h-3.5" aria-hidden="true" /> {t('I give this', 'Ik geef dit')}</button>}
      <Problem text={error} />
    </div>
  );
};

const Theirs = ({ list, onList, onReload, onClose }) => {
  const t = useT();
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-white break-words" data-testid="wish-title">{list.title}</h2>
        {list.note && <p className="text-white text-opacity-70 break-words">{list.note}</p>}
        <Note>{t('Mark what you will give, so nobody buys the same gift. Whoever made this list does not see on their own page what is chosen.', 'Duid aan wat je geeft, zo koopt niemand hetzelfde. Wie deze lijst maakte, ziet op de eigen pagina niet wat er gekozen is.')}</Note>
      </div>
      {!list.items.length && <Note>{t('There is nothing on this list yet.', 'Er staat nog niets op deze lijst.')}</Note>}
      <ul className="space-y-3" data-testid="wish-gifts">
        {inOrder(list).map((gift) => <Card key={gift.id} list={list} gift={gift} dim={!!gift.taken}><Give list={list} gift={gift} onList={onList} onReload={onReload} /></Card>)}
      </ul>
      <Btn variant="secondary" onClick={onClose} testid="wish-own">{t('Make a wishlist yourself', 'Zelf een verlanglijstje maken')}</Btn>
    </div>
  );
};

/* ================= Start ================= */

const Start = ({ onOpen }) => {
  const t = useT();
  const account = useAccount();
  const { busy, error, run } = useTask();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [lists, setLists] = useState(() => Object.entries(myLists.all()).map(([id, l]) => ({ id, title: l.title })));
  useEffect(() => {
    if (!account) return;
    wishApi('GET').then((r) => setLists((here) => [...r.lists, ...here.filter((l) => !r.lists.some((x) => x.id === l.id))])).catch(() => {});
  }, [account]);
  const make = (e) => {
    e.preventDefault();
    run(async () => {
      const r = await wishApi('POST', '', { body: { title, note } });
      myLists.set(r.list.id, { key: r.key, title: r.list.title });
      onOpen(r.list.id);
    });
  };
  return (
    <div className="space-y-6">
      {lists.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-white">{t('Your lists', 'Jouw lijsten')}</h2>
          <ul className="space-y-2" data-testid="wish-lists">
            {lists.map((l) => <li key={l.id}><button type="button" className="w-full text-left rounded-xl px-4 py-3 text-white font-medium break-words" style={sub} onClick={() => onOpen(l.id)}>{l.title}</button></li>)}
          </ul>
        </section>
      )}
      <form onSubmit={make} className="space-y-4">
        <Labeled label={t('Name of your list', 'Naam van je lijst')}><Input value={title} onChange={setTitle} maxLength={80} placeholder={t('Emma\'s birthday', 'Verjaardag van Emma')} testid="wish-new-title" /></Labeled>
        <Labeled label={t('A word for who gives (optional)', 'Een woordje voor wie geeft (mag leeg)')}><Input value={note} onChange={setNote} maxLength={500} testid="wish-new-note" /></Labeled>
        <Problem text={error} />
        <Btn type="submit" disabled={busy || !title.trim()} testid="wish-make">{t('Make wishlist', 'Maak verlanglijstje')}</Btn>
        <Note>{t('We keep the list on our server, so others can open it. It is deleted a year after you last opened it, or after two years if it is in your account.', 'We bewaren de lijst op onze server, zodat anderen ze kunnen openen. Een jaar nadat je ze laatst opende, wordt ze gewist. Staat ze in je account, dan is dat na twee jaar.')}</Note>
      </form>
    </div>
  );
};

export const Wishlist = () => {
  const t = useT();
  const [open, setOpen] = useState(() => readHash(window.location.hash));
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const id = open?.id;

  const show = useCallback((next) => {
    setList(next);
    const known = myLists.all()[next.id];
    if (next.mine && known && known.title !== next.title) myLists.set(next.id, { ...known, title: next.title });
  }, []);
  const load = useCallback(async () => {
    if (!id) return;
    const key = open.key || myLists.all()[id]?.key;
    try {
      const got = await wishApi('GET', `/${id}`, { key });
      setError('');
      if (got.mine && open.key) myLists.set(id, { key, title: got.title });
      // The private link does not stay in the address bar, so nobody shares it by accident
      setHash(`#list=${id}`);
      show(got);
    } catch (e) {
      if (e.message === 'not_found') myLists.set(id, null);
      setError(e.message);
    }
  }, [id, open, show]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const onHash = () => { setList(null); setError(''); setOpen(readHash(window.location.hash)); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  // Others may have chosen something in the meantime
  const theirs = list && !list.mine;
  useEffect(() => {
    if (!theirs) return undefined;
    const back = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [theirs, load]);

  const go = (next) => { setList(null); setError(''); setHash(next ? `#list=${next}` : ''); setOpen(next ? { id: next, key: null } : null); };
  if (!open) return <Start onOpen={go} />;
  if (!list && error) {
    return (
      <div className="space-y-4">
        <Problem text={error === 'not_found' ? t('This list does not exist, or it was deleted.', 'Deze lijst bestaat niet of is verwijderd.') : wishError(error, t)} />
        <Btn onClick={() => go(null)}>{t('Make a wishlist', 'Verlanglijstje maken')}</Btn>
      </div>
    );
  }
  if (!list) return <p className="text-white text-opacity-60 text-sm" role="status">{t('Loading the list…', 'De lijst wordt geladen…')}</p>;
  return list.mine
    ? <Mine key={list.id} list={list} listKey={myLists.all()[list.id]?.key} onList={show} onClose={() => go(null)} />
    : <Theirs key={list.id} list={list} onList={show} onReload={load} onClose={() => go(null)} />;
};
