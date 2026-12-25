// Configurazione Supabase
const SUPABASE_URL = 'https://twfvwvfwcykyqlsaleyc.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ggZShr3HkFhUZTNivcn8_A_QYO4w5P7';

// Importa la libreria Supabase da CDN
const { createClient } = supabase;

// Crea il client Supabase
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

console.log('✅ Supabase configurato correttamente');

// ============================================================
// 🔐 FUNZIONI DI AUTENTICAZIONE
// ============================================================

async function signUp(email, password, userData = {}) {
  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: userData
      }
    });
    
    if (error) throw error;
    console.log('✅ Registrazione effettuata:', data.user.email);
    return { success: true, data };
  } catch (error) {
    console.error('❌ Errore registrazione:', error.message);
    return { success: false, error: error.message };
  }
}

async function signIn(email, password) {
  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) throw error;
    console.log('✅ Login effettuato:', data.user.email);
    return { success: true, data };
  } catch (error) {
    console.error('❌ Errore login:', error.message);
    return { success: false, error: error.message };
  }
}

async function signOut() {
  try {
    const { error } = await supabaseClient.auth.signOut();
    
    if (error) throw error;
    console.log('✅ Logout effettuato');
    return { success: true };
  } catch (error) {
    console.error('❌ Errore logout:', error.message);
    return { success: false, error: error.message };
  }
}

async function getCurrentUser() {
  try {
    const { data: { user }, error } = await supabaseClient.auth.getUser();
    
    if (error) throw error;
    return user;
  } catch (error) {
    console.error('❌ Errore recupero utente:', error.message);
    return null;
  }
}

// ============================================================
// 📊 FUNZIONI DATABASE
// ============================================================

async function insertData(table, data) {
  try {
    const { data: response, error } = await supabaseClient
      .from(table)
      .insert([data])
      .select();
    
    if (error) throw error;
    console.log(`✅ Dati inseriti in ${table}:`, response);
    return { success: true, data: response };
  } catch (error) {
    console.error(`❌ Errore inserimento in ${table}:`, error.message);
    return { success: false, error: error.message };
  }
}

async function readData(table, options = {}) {
  try {
    let query = supabaseClient.from(table).select(options.select || '*');
    
    if (options.filter) {
      query = query.eq(options.filter.column, options.filter.value);
    }
    if (options.limit) {
      query = query.limit(options.limit);
    }
    if (options.order) {
      query = query.order(options.order.column, { ascending: options.order.ascending !== false });
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    console.log(`✅ Dati letti da ${table}:`, data);
    return { success: true, data };
  } catch (error) {
    console.error(`❌ Errore lettura da ${table}:`, error.message);
    return { success: false, error: error.message };
  }
}

async function updateData(table, id, data) {
  try {
    const { data: response, error } = await supabaseClient
      .from(table)
      .update(data)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    console.log(`✅ Dati aggiornati in ${table}:`, response);
    return { success: true, data: response };
  } catch (error) {
    console.error(`❌ Errore aggiornamento in ${table}:`, error.message);
    return { success: false, error: error.message };
  }
}

async function deleteData(table, id) {
  try {
    const { error } = await supabaseClient
      .from(table)
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    console.log(`✅ Dati eliminati da ${table}`);
    return { success: true };
  } catch (error) {
    console.error(`❌ Errore eliminazione da ${table}:`, error.message);
    return { success: false, error: error.message };
  }
}

// ============================================================
// 📁 FUNZIONI STORAGE
// ============================================================

async function uploadFile(bucket, path, file) {
  try {
    const { data, error } = await supabaseClient.storage
      .from(bucket)
      .upload(path, file);
    
    if (error) throw error;
    console.log(`✅ File caricato in ${bucket}/${path}:`, data);
    return { success: true, data };
  } catch (error) {
    console.error(`❌ Errore caricamento in ${bucket}:`, error.message);
    return { success: false, error: error.message };
  }
}

async function downloadFile(bucket, path) {
  try {
    const { data, error } = await supabaseClient.storage
      .from(bucket)
      .download(path);
    
    if (error) throw error;
    console.log(`✅ File scaricato da ${bucket}/${path}`);
    return { success: true, data };
  } catch (error) {
    console.error(`❌ Errore download da ${bucket}:`, error.message);
    return { success: false, error: error.message };
  }
}

async function deleteFile(bucket, path) {
  try {
    const { error } = await supabaseClient.storage
      .from(bucket)
      .remove([path]);
    
    if (error) throw error;
    console.log(`✅ File eliminato da ${bucket}/${path}`);
    return { success: true };
  } catch (error) {
    console.error(`❌ Errore eliminazione da ${bucket}:`, error.message);
    return { success: false, error: error.message };
  }
}

function getPublicUrl(bucket, path) {
  const { data } = supabaseClient.storage.from(bucket).getPublicUrl(path);
  console.log(`✅ URL pubblico: ${data.publicUrl}`);
  return data.publicUrl;
}

// ============================================================
// 👤 FUNZIONI UTENTE
// ============================================================

async function getUserProfile(userId) {
  return await readData('profiles', {
    filter: { column: 'id', value: userId }
  });
}

async function updateUserProfile(userId, profileData) {
  return await updateData('profiles', userId, profileData);
}

// Esporta le funzioni
window.supabaseApi = {
  // Auth
  signUp,
  signIn,
  signOut,
  getCurrentUser,
  
  // Database
  insertData,
  readData,
  updateData,
  deleteData,
  
  // Storage
  uploadFile,
  downloadFile,
  deleteFile,
  getPublicUrl,
  
  // Profile
  getUserProfile,
  updateUserProfile,
  
  // Client
  supabaseClient
};

console.log('✅ API Supabase disponibile come window.supabaseApi');
