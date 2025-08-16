// ===== CONFIG =====
const supabaseUrl = 'https://cpwywcuqygvyshtfelcp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNwd3l3Y3VxeWd2eXNodGZlbGNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI5NDA5MzksImV4cCI6MjA2ODUxNjkzOX0.8Yu26CNBzAHUDa55rwl-JwSpayBdJgzeR4VrDyFuyjg';
const client = supabase.createClient(supabaseUrl, supabaseKey);
const BUCKET = 'profileimages';

// helper: convert image URL -> dataURL (for jsPDF)
async function imageUrlToDataUrl(url) {
  try {
    const resp = await fetch(url);
    const blob = await resp.blob();
    return await new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onloadend = () => res(reader.result);
      reader.onerror = rej;
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.warn('imageUrlToDataUrl failed', e);
    return null;
  }
}

// ===== DOM ready
document.addEventListener('DOMContentLoaded', () => {
  // --- Registration handling ---
  const form = document.getElementById('registrationForm');
  if (form) {
//     form.addEventListener('submit', async (e) => {
//       e.preventDefault();

//       const name = document.getElementById('name').value.trim();
//       const email = document.getElementById('email').value.trim();
//       const password = document.getElementById('password').value.trim();
//       const gender = document.getElementById('gender').value;
//       const dob = document.getElementById('dob').value;
//       const father_name = document.getElementById('father_name').value.trim();
//       const phone = document.getElementById('phone').value.trim();
//       const id_number = document.getElementById('id_number').value.trim();
//       const course = document.getElementById('course').value;
//       const qualification = document.getElementById('qualification').value.trim();
//       const imageFile = document.getElementById('image').files[0];

//       if (!imageFile) { alert('Please select an image'); return; }

//       // Upload image
//       const imageName = `${Date.now()}_${imageFile.name}`;
//       const { error: uploadError } = await client.storage
//         .from(BUCKET)
//         .upload(imageName, imageFile);

//       if (uploadError) {
//         console.error('Upload error:', uploadError);
//         alert('Image upload failed: ' + (uploadError.message || uploadError));
//         return;
//       }

//       const image_url = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${imageName}`;

//       // Insert into studentdata (note: column names match SQL table)
//       const { error: insertError } = await client
//         .from('studentdata')
//         .insert([{
//           name, email, password, gender, dob,
//           father_name, phone, id_number, course,
//           qualification, image_url, status: 'pending'
//         }]);

//       if (insertError) {
//         console.error('Insert error:', insertError);
//         alert('Error saving data: ' + (insertError.message || JSON.stringify(insertError)));
//         return;
//       }

//       localStorage.setItem('student_id', id_number);
//       // redirect to dashboard
//       window.location.href = 'dashboard.html';
//     });
//   }

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Loader ko element ke tarah lo
  let loader = document.getElementById("loader");
  loader.style.display = "block";

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const gender = document.getElementById('gender').value;
  const dob = document.getElementById('dob').value;
  const father_name = document.getElementById('father_name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const id_number = document.getElementById('id_number').value.trim();
  const course = document.getElementById('course').value;
  const qualification = document.getElementById('qualification').value.trim();
  const imageFile = document.getElementById('image').files[0];

  // ===== REGEX VALIDATION =====
  const nameRegex = /^[A-Za-z\s]{3,50}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex = /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/; 
  const phoneRegex = /^(\+92|0)?3\d{9}$/;
  const idRegex = /^[0-9]{13}$/;

  if (!nameRegex.test(name)) {
    alert('Name must be 3–50 letters only.');
    loader.style.display = "none";
    return;
  }
  if (!emailRegex.test(email)) {
    alert('Invalid email format.');
    loader.style.display = "none";
    return;
  }
  if (!passwordRegex.test(password)) {
    alert('Password must be at least 6 characters, include 1 capital letter and 1 number.');
    loader.style.display = "none";
    return;
  }
  if (!phoneRegex.test(phone)) {
    alert('Invalid phone number. Must be a valid Pakistani number.');
    loader.style.display = "none";
    return;
  }
  if (!idRegex.test(id_number)) {
    alert('ID Number must be 13 digits without dashes.');
    loader.style.display = "none";
    return;
  }
  if (!imageFile) {
    alert('Please select an image');
    loader.style.display = "none";
    return;
  }

  // ===== Image upload =====
  const imageName = `${Date.now()}_${imageFile.name}`;
  const { error: uploadError } = await client.storage
    .from(BUCKET)
    .upload(imageName, imageFile);

  if (uploadError) {
    console.error('Upload error:', uploadError);
    alert('Image upload failed: ' + (uploadError.message || uploadError));
    loader.style.display = "none";
    return;
  }

  const image_url = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${imageName}`;

  // ===== Insert into Supabase =====
  const { error: insertError } = await client
    .from('studentdata')
    .insert([{
      name, email, password, gender, dob,
      father_name, phone, id_number, course,
      qualification, image_url, status: 'pending'
    }]);

  if (insertError) {
    console.error('Insert error:', insertError);
    alert('Error saving data: ' + (insertError.message || JSON.stringify(insertError)));
    loader.style.display = "none";
    return;
  }

  localStorage.setItem('student_id', id_number);
  loader.style.display = "none";
  window.location.href = 'dashboard.html';
});
  }
  // --- Dashboard handling ---
  const studentList = document.getElementById('studentList');
  const checkBtn = document.getElementById('checkBtn');
  const searchId = document.getElementById('searchId');
  const savedId = localStorage.getItem('student_id');

  if (studentList) {
    // auto-fill saved ID
    if (savedId && (!searchId.value || searchId.value.trim() === '')) {
      searchId.value = savedId;
      loadById(savedId);
    }

    checkBtn?.addEventListener('click', () => {
      const id = (searchId.value || '').trim();
      if (!id) { alert('Enter an ID'); return; }
      loadById(id);
    });
  }
});

// ===== function: loadById =====
async function loadById(id) {
  const studentList = document.getElementById('studentList');
  studentList.innerHTML = '<div class="card"><p>Loading...</p></div>';

  const { data, error } = await client
    .from('studentdata')
    .select('*')
    .eq('id_number', id)
    .order('inserted_at', { ascending: false });

  if (error) {
    console.error('Fetch error:', error);
    studentList.innerHTML = `<div class="card"><p>Error: ${error.message}</p></div>`;
    return;
  }

  if (!data || data.length === 0) {
    studentList.innerHTML = '<div class="card"><p>No records found for this ID.</p></div>';
    return;
  }

  // render cards with Approve / Reject buttons
  studentList.innerHTML = data.map((s, idx) => `
    <div class="student-card card" data-idx="${idx}">
      <img src="${s.image_url}" alt="${s.name}" />
      <div class="card-info">
        <h3>${s.name}</h3>
        <p>ID: ${s.id_number}</p>
        <p>Course: ${s.course}</p>
        <p>Status: <strong id="status-${idx}">${s.status}</strong></p>
        <div class="actions">
          <button class="btn approve" data-idx="${idx}">Approve</button>
          <button class="btn reject" data-idx="${idx}">Reject</button>
          <button class="btn download" data-idx="${idx}">Download PDF</button>
        </div>
      </div>
    </div>
  `).join('');

  // attach Approve / Reject handlers
  document.querySelectorAll('.approve').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.getAttribute('data-idx'));
      await updateStatus(data[idx].id_number, 'approved', idx);
    });
  });

  document.querySelectorAll('.reject').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.getAttribute('data-idx'));
      await updateStatus(data[idx].id_number, 'rejected', idx);
    });
  });

  // attach download handlers
  document.querySelectorAll('.download').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.getAttribute('data-idx'));
      const student = data[idx];

      try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        doc.setFontSize(16);
        doc.text('Student Details', 20, 30);

        doc.setFontSize(12);
        doc.text(`Name: ${student.name || ''}`, 20, 50);
        doc.text(`ID: ${student.id_number || ''}`, 20, 65);
        doc.text(`Course: ${student.course || ''}`, 20, 80);
        doc.text(`Qualification: ${student.qualification || ''}`, 20, 95);
        doc.text(`Status: ${student.status || ''}`, 20, 110);
        doc.text(`Registered: ${student.inserted_at ? new Date(student.inserted_at).toLocaleString() : ''}`, 20, 125);

        if (student.image_url) {
          const dataUrl = await imageUrlToDataUrl(student.image_url);
          if (dataUrl) {
            try {
              doc.addImage(dataUrl, 'JPEG', 140, 40, 120, 120);
            } catch (e) {
              console.warn('addImage failed', e);
            }
          }
        }

        doc.save(`${(student.name || 'student')}_${(student.course || '')}.pdf`);
      } catch (e) {
        console.error('PDF error', e);
        alert('PDF generation failed');
      }
    });
  });
}

// ===== helper: update status =====
async function updateStatus(id_number, newStatus, idx) {
  const { error } = await client
    .from('studentdata')
    .update({ status: newStatus })
    .eq('id_number', id_number);

  if (error) {
    console.error('Status update error:', error);
    alert('Error updating status: ' + (error.message || JSON.stringify(error)));
    return;
  }

  // Update on page without reload
  document.getElementById(`status-${idx}`).textContent = newStatus;
  alert(`Status changed to "${newStatus}" successfully`);
}
