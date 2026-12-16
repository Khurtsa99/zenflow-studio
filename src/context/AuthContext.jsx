import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  // profile нь аль хэрэглэгчийнх болохыг хамт хадгална (session ирэхээс өмнө null гэж андуурахгүй)
  const [profileState, setProfileState] = useState({ uid: null, data: null })

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const uid = session?.user?.id
  // undefined = ачаалж байна, null = profile олдсонгүй
  const profile = !uid ? null : profileState.uid === uid ? profileState.data : undefined

  const fetchProfile = useCallback(async () => {
    if (!uid) return
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
    setProfileState({ uid, data: data ?? null })
  }, [uid])

  useEffect(() => {
    if (uid) fetchProfile()
  }, [uid, fetchProfile])

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      profile: profile ?? null,
      isAdmin: profile?.role === 'admin',
      isTrainer: profile?.role === 'trainer',
      loading: authLoading || (!!uid && profile === undefined),
      refreshProfile: fetchProfile,
      signUp: (email, password, fullName, extra = {}) =>
        supabase.auth.signUp({ email, password, options: { data: { full_name: fullName, ...extra } } }),
      signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
      signOut: () => supabase.auth.signOut(),
      sendResetEmail: (email) =>
        supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` }),
      updatePassword: (password) => supabase.auth.updateUser({ password }),
    }),
    [session, profile, authLoading, uid, fetchProfile]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth нь AuthProvider дотор ашиглагдах ёстой')
  return ctx
}
