import React from 'react';
import Link from 'next/link';
import { UserRound } from 'lucide-react';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { ACCOUNTS, useAccount } from './store';
import Photo from './Photo';

/** In the header: sign in, or your own photo. */
const AccountButton = () => {
  const account = useAccount();
  const lang = useLang();
  const t = useT();
  if (!ACCOUNTS) return null;
  const text = account ? t(`Account of ${account.name}`, `Account van ${account.name}`) : t('Sign in', 'Aanmelden');
  return (
    <Link href={localPath(lang, '/account')} prefetch={false} className="k-acc-btn" aria-label={text} title={text} data-testid="account-button">
      {account ? <Photo account={account} size={36} /> : <span className="k-photo k-photo-out"><UserRound aria-hidden="true" /></span>}
    </Link>
  );
};

export default AccountButton;
