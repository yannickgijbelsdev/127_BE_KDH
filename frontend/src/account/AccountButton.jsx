import React from 'react';
import Link from 'next/link';
import { UserRound } from 'lucide-react';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { useAccount } from './store';
import Photo from './Photo';
import { LEVEL_NAMES, LevelLabel } from './Level';

/** In the header: sign in, or your own photo. */
const AccountButton = () => {
  const account = useAccount();
  const lang = useLang();
  const t = useT();
  const level = LEVEL_NAMES[account?.level?.level];
  const text = account ? t(`Account of ${account.name}`, `Account van ${account.name}`) + (level ? `, ${t(...level)}` : '') : t('Sign in', 'Aanmelden');
  return (
    <Link href={localPath(lang, '/account')} prefetch={false} className="k-acc-btn" aria-label={text} title={text} data-testid="account-button">
      {account ? <><Photo account={account} size={36} />{level && <LevelLabel level={account.level.level} />}</> : <span className="k-photo k-photo-out"><UserRound aria-hidden="true" /></span>}
    </Link>
  );
};

export default AccountButton;
