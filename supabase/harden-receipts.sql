-- AssignMate: kukuhkan simpanan resit (pilihan, selamat dijalankan bila-bila masa)
-- Hadkan saiz resit kepada 5 MB dan jenis fail kepada gambar atau PDF sahaja.
update storage.buckets
   set file_size_limit = 5242880,
       allowed_mime_types = array['image/jpeg','image/png','image/webp','image/heic','image/heif','application/pdf']
 where id = 'am-receipts';
