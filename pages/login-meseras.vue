<template>
  <main class="min-h-screen bg-[#050505] text-white font-sans flex items-center justify-center p-4 antialiased selection:bg-[#D4AF37] selection:text-black">
    <div class="w-full max-w-sm bg-[#111]/90 backdrop-blur-xl border border-[#D4AF37]/20 p-8 md:p-10 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-all duration-300">
      
      <header class="text-center mb-8 select-none">
        <div class="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5 bg-[#D4AF37]/10 text-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.15)] border border-[#D4AF37]/30">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
          </svg>
        </div>
        <h1 class="text-xl font-serif text-[#D4AF37] uppercase tracking-[0.1em] initialism drop-shadow-sm">Terminal POS</h1>
        <p class="text-[10px] text-neutral-500 mt-2 uppercase tracking-widest font-bold">Acceso a Meseras</p>
      </header>

      <form @submit.prevent="handleLogin" class="space-y-5" autocomplete="off">
        
        <div class="space-y-1 group">
          <label for="username" class="text-[10px] text-neutral-400 uppercase font-bold ml-1 group-focus-within:text-[#D4AF37] transition-colors">Nombre de Mesera</label>
          <input 
            id="username"
            v-model="username" 
            type="text" 
            required 
            maxlength="80"
            placeholder="Ej: Elizabeth" 
            autocomplete="username"
            :disabled="cargando"
            class="w-full bg-black/60 border border-white/10 p-4 rounded-xl focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/30 outline-none transition-all duration-300 text-sm font-light placeholder:text-neutral-600 disabled:opacity-50 shadow-inner" 
          />
        </div>
        
        <div class="space-y-1 group">
          <label for="password" class="text-[10px] text-neutral-400 uppercase font-bold ml-1 group-focus-within:text-[#D4AF37] transition-colors">Clave de Acceso</label>
          <input 
            id="password"
            v-model="password" 
            type="password" 
            required 
            maxlength="128"
            placeholder="••••••••" 
            autocomplete="current-password"
            :disabled="cargando"
            class="w-full bg-black/60 border border-white/10 p-4 rounded-xl focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/30 outline-none transition-all duration-300 text-sm font-light placeholder:text-neutral-600 disabled:opacity-50 shadow-inner" 
          />
        </div>

        <transition name="fade">
          <div 
            v-if="errorMensaje" 
            role="alert"
            aria-live="assertive"
            class="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] text-center rounded-xl uppercase tracking-widest font-bold shadow-sm backdrop-blur-sm"
          >
            {{ errorMensaje }}
          </div>
        </transition>

        <button 
          type="submit" 
          :disabled="cargando" 
          class="w-full py-4 bg-[#D4AF37] text-black font-bold uppercase tracking-widest rounded-xl hover:bg-white active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none transition-all duration-300 text-xs mt-6 shadow-[0_0_15px_rgba(212,175,55,0.2)] hover:shadow-[0_0_25px_rgba(212,175,55,0.5)] focus:outline-none focus:ring-4 focus:ring-[#D4AF37]/40 relative overflow-hidden"
        >
          <span v-if="cargando" class="flex items-center justify-center gap-2">
            <div class="w-4 h-4 border-2 border-black border-t-transparent animate-spin rounded-full"></div>
            Ingresando...
          </span>
          <span v-else>Abrir Turno</span>
        </button>
      </form>
    </div>
  </main>
</template>

<script setup>
import { sanearTextoPlano } from '~/utils/seguridadInput'

// CLIENTE NATIVE SUPABASE PARA NUXT 3 (Seguro en SSR)
const supabase = useSupabaseClient()

const username = ref('')
const password = ref('')
const cargando = ref(false)
const errorMensaje = ref('') 

// ==========================================
// 🛡️ PILLAR SEO: Ofuscación y Ocultamiento Total (SSR)
// ==========================================
useHead({
  title: 'Terminal POS | Palacio Nacional',
  meta: [
    { name: 'robots', content: 'noindex, nofollow, noarchive, nosnippet' }
  ]
})

// ==========================================
// 🔐 LÓGICA DE NEGOCIO & BLINDAJE DE SEGURIDAD
// ==========================================
const handleLogin = async () => {
  if (cargando.value) return
  
  cargando.value = true
  errorMensaje.value = '' 
  
  const usuarioLimpio = sanearTextoPlano(username.value, { maxLongitud: 80 })
  if (!/^[^\s<>'"`;()\\]{2,80}$/.test(usuarioLimpio) || !password.value) {
    errorMensaje.value = "Código o mesera incorrecta."
    cargando.value = false
    return
  }

  let emailParaSupabase = usuarioLimpio
  if (!emailParaSupabase.includes('@')) {
    emailParaSupabase = emailParaSupabase.toLowerCase() + '@palacio.com'
  }

  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: emailParaSupabase,
      password: password.value,
    })

    if (authError) {
      errorMensaje.value = "Código o mesera incorrecta."
      cargando.value = false
      return
    }

    // Consulta directa de validación de perfil y rol asignado en la base de datos
    const { data: perfil, error: perfilError } = await supabase
      .from('perfiles')
      .select('rol, nombre')
      .eq('id', authData.user.id)
      .single()

    if (perfilError || !perfil) {
      errorMensaje.value = "Error de conexión."
      await supabase.auth.signOut()
      cargando.value = false
      return
    }

    if (!usuarioLimpio.includes('@') && perfil.nombre !== usuarioLimpio) {
      errorMensaje.value = "Usuario incorrecto. Revisa mayúsculas y minúsculas."
      await supabase.auth.signOut() 
      cargando.value = false
      return
    }

    // BLINDAJE ULTRA ESTRICTO: Control de acceso basado en roles por software
    // Si un administrador o cualquier otro usuario intenta colarse mediante esta interfaz, el sistema lo eyecta inmediatamente.
    if (perfil.rol !== 'mesera' && perfil.rol !== 'mesera_temporal') {
      errorMensaje.value = "Acceso denegado. Portal exclusivo para el personal de servicio."
      await supabase.auth.signOut() 
    } else {
      // Éxito: Redirección instantánea a la terminal operativa usando navegación nativa Nuxt 3
      return navigateTo('/terminal-pos')
    }
  } catch (error) {
    errorMensaje.value = "Error interno de seguridad."
    await supabase.auth.signOut()
  } finally {
    cargando.value = false
  }
}
definePageMeta({
  layout: false // Apaga el layout maestro. Ni Navbar ni Footer aparecerán.
})
</script>

<style scoped>
/* RENDIMIENTO: Suavizado por hardware para prevenir saltos cromáticos */
.antialiased {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Transición animada y fluida para el renderizado del mensaje de error */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>