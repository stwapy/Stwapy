import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const INITIAL_KYC: any[] = [];

// Helper to get cache file path
function getStorageFile() {
  const dir = path.join(process.cwd(), '.stwapy_cache');
  if (!fs.existsSync(dir)) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch {}
  }
  return path.join(dir, 'verifications.json');
}

function loadVerifications(): any[] {
  try {
    const file = getStorageFile();
    if (fs.existsSync(file)) {
      const data = fs.readFileSync(file, 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Failed reading verification store:', e);
  }
  return [...INITIAL_KYC];
}

function saveVerifications(data: any[]) {
  try {
    const file = getStorageFile();
    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed writing verification store:', e);
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get('email');

  const list = loadVerifications();

  if (email) {
    const cleanEmail = email.toLowerCase().trim();
    const found = list.find((v) => v.email.toLowerCase() === cleanEmail);
    return NextResponse.json({
      success: true,
      data: found || null,
    }, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      }
    });
  }

  return NextResponse.json({
    success: true,
    data: list,
  }, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, payload } = body;
    const list = loadVerifications();

    if (action === 'SUBMIT_KYC') {
      const {
        studentName,
        email,
        phone,
        alternatePhone,
        address,
        college,
        enrollmentNumber,
        idCardImageUrl,
        course,
        yearOfStudy,
      } = payload;

      const cleanEmail = (email || '').toLowerCase().trim();
      const existingIdx = list.findIndex((v) => v.email.toLowerCase() === cleanEmail);

      const entry = {
        id: existingIdx >= 0 ? list[existingIdx].id : `ver_${Date.now()}`,
        studentName: studentName || 'Student',
        email: cleanEmail,
        phone: phone || '',
        alternatePhone: alternatePhone || '',
        address: address || '',
        college: college || 'College Campus',
        enrollmentNumber: enrollmentNumber || '',
        idCardImageUrl: idCardImageUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80',
        course: course || 'Degree Student',
        yearOfStudy: yearOfStudy || 'Enrolled',
        state: 'Odisha',
        status: 'PENDING',
        isCustomCollege: payload.isCustomCollege || false,
        collegeAddress: payload.collegeAddress || '',
        district: payload.district || 'Odisha',
        submittedAt: new Date().toISOString(),
      };

      if (existingIdx >= 0) {
        list[existingIdx] = entry;
      } else {
        list.unshift(entry);
      }

      saveVerifications(list);
      return NextResponse.json({ success: true, data: entry }, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        }
      });
    }

    if (action === 'APPROVE_KYC') {
      const { id, email, reviewedBy } = payload;
      const found = list.find((v) => (id && v.id === id) || (email && v.email.toLowerCase() === email.toLowerCase()));

      if (found) {
        found.status = 'VERIFIED';
        found.reviewedAt = new Date().toISOString();
        found.reviewedBy = reviewedBy || 'Admin';
        saveVerifications(list);
        return NextResponse.json({ success: true, data: found }, {
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          }
        });
      }
      return NextResponse.json({ success: false, error: 'Verification record not found' }, { status: 404 });
    }

    if (action === 'REJECT_KYC') {
      const { id, email, reason, reviewedBy } = payload;
      const found = list.find((v) => (id && v.id === id) || (email && v.email.toLowerCase() === email.toLowerCase()));

      if (found) {
        found.status = 'REJECTED';
        found.reviewedAt = new Date().toISOString();
        found.rejectionReason = reason || 'Unreadable ID card photo or invalid credentials.';
        found.reviewedBy = reviewedBy || 'Admin';
        saveVerifications(list);
        return NextResponse.json({ success: true, data: found }, {
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          }
        });
      }
      return NextResponse.json({ success: false, error: 'Verification record not found' }, { status: 404 });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Server error' }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
