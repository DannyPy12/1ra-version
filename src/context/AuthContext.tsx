import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react'
import { Alert } from 'react-native'
import { supabase } from '../Backend/supabaseClient'
import type { AuthResponse } from '@supabase/supabase-js'

export type User = {
  id: string
  email: string
  name: string
  role: 'customer' | 'admin' | 'super_admin'
}

type AuthContextType = {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => Promise<void>
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const getSession = async () => {
      const { data, error } = await supabase.auth.getUser()
      if (error || !data?.user) return
      const profile = await fetchUserProfile(data.user.id)
      setUser(profile)
    }
    getSession()
  }, [])

  const fetchUserProfile = async (userId: string): Promise<User> => {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
    if (error) throw error
    return {
      id: data.id,
      email: data.email,
      name: data.name,
      role: data.role as 'customer' | 'admin' | 'super_admin',
    }
  }

  // 🔐 LOGIN normal
  const login = async (email: string, password: string) => {
    try {
      setLoading(true)
      const { data, error }: AuthResponse = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error

      // Si el usuario no ha confirmado el correo, Supabase lo devuelve pero no hay sesión activa
      const { user } = data
      if (!user) {
        Alert.alert(
          'Cuenta no verificada',
          'Por favor verifica tu correo antes de iniciar sesión.'
        )
        return
      }

      const userData = await fetchUserProfile(user.id)
      setUser(userData)
    } catch (err: any) {
      console.error('Error login:', err.message)
      Alert.alert('Error', 'Credenciales incorrectas o usuario no encontrado')
    } finally {
      setLoading(false)
    }
  }

  // 🧾 REGISTER con verificación forzada
  const register = async (email: string, password: string, name: string) => {
    try {
      setLoading(true)
      const { data, error }: AuthResponse = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: 'https://example.com/verify', // opcional si tienes deep link
        },
      })
      if (error) throw error

      // 🔥 SI Supabase requiere verificación, data.user será null
      const userId = data?.user?.id

      if (!userId) {
        Alert.alert(
          'Verifica tu correo',
          'Te enviamos un enlace de confirmación. Revisa tu correo y verifica tu cuenta antes de iniciar sesión.'
        )
        return
      }

      // 🔹 Si la confirmación está desactivada, entonces sí se crea el perfil
      const { error: insertError } = await supabase.from('profiles').insert([
        {
          id: userId,
          email,
          name,
          role: 'customer',
        },
      ])
      if (insertError) throw insertError

      Alert.alert(
        'Cuenta creada',
        'Tu cuenta se creó correctamente. Ahora puedes iniciar sesión.'
      )
      // 👇 No se loguea automáticamente, solo se muestra mensaje
    } catch (err: any) {
      console.error('Error registro:', err.message)
      Alert.alert('Error', 'No se pudo crear la cuenta')
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      setLoading(true)
      await supabase.auth.signOut()
      setUser(null)
    } catch (err: any) {
      console.error('Error logout:', err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
