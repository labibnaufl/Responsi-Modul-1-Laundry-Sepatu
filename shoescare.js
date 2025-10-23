const express = require('express');
const {createClient} = require('@supabase/supabase-js');
const cors = require("cors");

require('dotenv').config();

const app = express();
app.use(express.json());

//Supabase Client
const supabase = createClient(
   process.env.SUPABASE_URL,
   process.env.SUPABASE_KEY
);

//Middleware buat frontend
app.use(cors({
   origin: 'http://localhost:3001', // Sesuaikan port frontend Next.js kamu
   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
   allowedHeaders: ['Content-Type'],
}));

//Route: GET (Health Check)
app.get('/', (req, res) => {
   res.json({
      message: 'Responsi: API Cuci Sepatu',
      version: '1.0.0',
      endpoints: {
         'GET /items': 'Ambil Data Semua Sepatu',
         'GET /items?status=': 'Filter Berdasarkan Status Sepatu',
         'GET /items/:id': 'Ambil Sepatu berdasrkan ID Sepatu',
         'POST /items': 'Tambah Sepatu Baru',
         'PUT /items/:id': 'Update Data Sepatu',
         'DELETE /items/:id': 'Hapus Sepatu'
      }
   });
});

//Route: GET /items (Data dan Filter Berdasarkan Sepatu)
app.get('/items', async (req, res) => {
   try {
      const {status} = req.query;
      let query = supabase.from('shoes').select('*');

      //Filter Status Sepatu
      if (status) {
         query = query.eq('status', status);
      }

      const {data, error} = await query.order('created_at', {ascending: false});

      if (error) throw error;

      res.json({
         success: true,
         count: data.length,
         data: data
      });
   } catch (error) {
      res.status(500).json({
         success: false,
         message: error.message
      });
   }
});

//Route: GET /items/:id (Ambil Sepatu Berdasrkan ID)
app.get('/items/:id', async (req, res) => {
   try {
      const {id} = req.params

      const { data, error } = await supabase
         .from('shoes')
         .select('*')
         .eq('id', id)
         .single();
      
      if (error) throw error;

      if (!data) {
         return res.status(404).json({
            success: false,
            message: 'Sepatu Tidak Ditemukan'
         });
      }

      res.json({
         success: true,
         data: data
      });
   } catch (error) {
      res.status(500).json({
         success: false,
         message: error.message
      });
   }
});

//Route: POST /items (Tambah Data Sepatu Baru)
app.post('/items', async (req, res) => {
   try{
      const { customer_name, shoe_type, color, shoe_brand, size, status, notes } = req.body;

      //Validasi Input
      if (!customer_name || !shoe_type || !status) {
         return res.status(400).json({
            success:false,
            message: 'Nama Customer, Jenis Sepatu, dan Status Wajib Diisi'
         });
      }

      const { data, error } = await supabase
      .from('shoes')
      .insert([{
         customer_name,
         shoe_type,
         shoe_brand: shoe_brand || null,
         color: color || null,
         size: size || null,
         status,
         notes: notes || null
      }])
      .select();
   
      if (error) throw error;

      res.status(201).json({
         success: true,
         message: 'Sepatu Berhasil Ditambahkan',
         data: data[0]
      });
   } catch (error) {
      res.status(500).json({
         success: false,
         message: error.message
      });
   }
});

//Route: PUT /items/:id (Update Sepatu)
app.put('/items/:id', async (req, res) => {
   try {
      const {id} = req.params;
      const { customer_name, shoe_type, shoe_brand, color, size, status, notes } = req.body;

      const updateData = {};
      if (customer_name !== undefined) updateData.customer_name = customer_name;
      if (shoe_type !== undefined) updateData.shoe_type = shoe_type;
      if (shoe_brand !== undefined) updateData.shoe_brand = shoe_brand;
      if (color !== undefined) updateData.color = color;
      if (size !== undefined) updateData.size = size;
      if (status !== undefined) updateData.status = status;
      if (notes !== undefined) updateData.notes = notes;

      const { data, error } = await supabase
      .from('shoes')
      .update(updateData)
      .eq('id', id)
      .select();

      if (error) throw error;

      if (!data || data.length === 0) {
         return res.status(404).json({
            success: false,
            message: 'Sepatu Tidak Ditemukan'
         });
      }

      res.json({
         success: true,
         message: 'Informasi Sepatu Berhasil Diperbarui',
         data: data[0]
      });
   } catch (error) {
      res.status(500).json({
         success: false,
         message: error.message
      });
   }
});

//Route : DELETE /items/:id (HAPUS SEPATU)
app.delete('/items/:id', async (req, res) => {
   try {
      const {id} = req.params;

      const {data, error} = await supabase
         .from('shoes')
         .delete()
         .eq('id', id)
         .select();

      if (error) throw error;

      if (!data || data.length === 0) {
         return res.status(404).json({
            success: false,
            message: 'Sepatu Tidak Ditemukan'
         });
      }

      res.json({
         success: true,
         message: 'Sepatu Berhasil Dihapus',
         data: data[0]
      });
   }  catch (error) {
      res.status(500).json({
         success: false,
         message: error.message
      });
   }
});

//Handle Error 404
app.use((req, res) => {
   res.status(404).json({
      success:false,
      message: 'Endpoint API Tidak Ada'
   });
});

//Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
   console.log(`Server berjalan pada port ${PORT}`);
});

module.exports = app;