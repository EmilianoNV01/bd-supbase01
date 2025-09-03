// Configuración de Supabase
const SUPABASE_URL = 'https://uuvzfosrfhkougdfvxwv.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1dnpmb3NyZmhrb3VnZGZ2eHd2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY4MjYxMDYsImV4cCI6MjA3MjQwMjEwNn0.NZ-cTKcOdxphhujzQQnLT6qMPdUVZ5M3-nK8YM9NAoY'; // Reemplaza con tu API key

// Inicializar Supabase
const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Elementos del DOM
const form = document.getElementById('userForm');
const messageDiv = document.getElementById('message');
const rangoSelect = document.getElementById('rango_id');

// Cargar rangos al iniciar
document.addEventListener('DOMContentLoaded', cargarRangos);

async function cargarRangos() {
    try {
        const { data: rangos, error } = await supabase
            .from('rangos')
            .select('id, nombre')
            .order('nombre');

        if (error) throw error;

        // Limpiar opciones existentes excepto la primera
        while (rangoSelect.options.length > 1) {
            rangoSelect.remove(1);
        }

        // Agregar rangos al select
        rangos.forEach(rango => {
            const option = document.createElement('option');
            option.value = rango.id;
            option.textContent = rango.nombre;
            rangoSelect.appendChild(option);
        });

    } catch (error) {
        console.error('Error cargando rangos:', error);
        mostrarMensaje('Error al cargar los rangos', 'error');
    }
}

// Manejar envío del formulario
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    mostrarMensaje('', 'hidden');

    const formData = {
        nombre: document.getElementById('nombre').value.trim(),
        email: document.getElementById('email').value.trim(),
        rango_id: parseInt(document.getElementById('rango_id').value)
    };

    try {
        // Validar email único
        const { data: existingUser, error: checkError } = await supabase
            .from('usuarios')
            .select('email')
            .eq('email', formData.email)
            .single();

        if (existingUser) {
            throw new Error('El email ya está registrado');
        }

        // Insertar usuario
        const { data, error } = await supabase
            .from('usuarios')
            .insert([formData])
            .select();

        if (error) throw error;

        mostrarMensaje('Usuario registrado exitosamente!', 'success');
        form.reset();

    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje(error.message || 'Error al registrar usuario', 'error');
    } finally {
        submitButton.disabled = false;
    }
});

function mostrarMensaje(mensaje, tipo) {
    messageDiv.textContent = mensaje;
    messageDiv.className = `message ${tipo}`;
    
    // Ocultar mensaje después de 5 segundos si es éxito
    if (tipo === 'success') {
        setTimeout(() => {
            messageDiv.className = 'message hidden';
        }, 5000);
    }
}