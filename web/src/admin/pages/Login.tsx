import { adminApi, type Staff } from '@sf/shared'
import { BrandMark } from '../../components/BrandMark'
import { useAsync } from '../../lib/useAsync'
import { Loading } from '../lib'

const ROLE_INFO = {
  owner: 'Owner: everything',
  manager: 'Manager: orders, tailoring, products, customers',
  tailor: 'Tailor: the tailoring board only',
  packer: 'Packing & dispatch: orders and tailoring',
}

/** Demo sign-in: pick a staff member. Production needs real authentication. */
export default function Login({ onSignIn }: { onSignIn: (s: Staff) => void }) {
  const { data } = useAsync(() => adminApi.staffList(), [])
  return (
    <div className="grid min-h-screen place-items-center bg-wine-950 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
        <BrandMark />
        <h1 className="mt-5 text-lg font-semibold">Back office sign-in</h1>
        <p className="text-sm text-stone-500">Demo: choose who you are. Each role sees different sections.</p>
        {!data ? (
          <Loading />
        ) : (
          <ul className="mt-4 space-y-2">
            {data.map((s) => (
              <li key={s.id}>
                <button onClick={async () => onSignIn(await adminApi.signIn(s.id))} className="flex w-full items-center gap-3 rounded-lg border border-stone-200 p-3 text-left hover:border-wine-400 hover:bg-wine-50">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-wine-800 text-sm font-bold text-white">{s.name[0]}</span>
                  <span>
                    <span className="block font-semibold">{s.name}</span>
                    <span className="block text-xs text-stone-500">{ROLE_INFO[s.role]}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
