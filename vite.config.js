import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.tsx',
            refresh: true,
        }),
        react(),
    ],
     base: './', 
});


// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// export default defineConfig({
//   plugins: [react()],
//   // Tambahkan baris ini. Gunakan './' untuk relative path, 
//   // atau '/nama-subfolder/' jika di-deploy di subfolder
//   base: './', 
// })
