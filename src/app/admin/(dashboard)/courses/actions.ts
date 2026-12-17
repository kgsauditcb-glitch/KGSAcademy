
'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { CourseMode, CourseStatus } from '@/types/database';

const COURSE_MODES: CourseMode[] = [
  'classroom',
  'live_online',
  'hybrid',
  'self_paced',
];

const COURSE_STATUSES: CourseStatus[] = [
  'draft',
  'published',
  'archived',
];

const SUPPORTED_CURRENCIES = [
  'INR',
  'USD',
  'GBP',
  'EUR',
  'AED',
  'AUD',
  'CAD',
  'SGD',
  'SAR',
  'JPY',
];

async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/admin/login');
  }

  const { data: isAdmin, error: adminError } =
    await supabase.rpc('is_admin');

  if (adminError || !isAdmin) {
    redirect('/admin/login');
  }

  return supabase;
}

function textValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function nullableText(value: string) {
  return value || null;
}

function nullableNumber(value: string) {
  if (!value) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function getUniqueSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  title: string,
  requestedSlug: string,
  excludeId?: string,
) {
  const baseSlug = makeSlug(requestedSlug || title) || 'course';

  for (let attempt = 1; attempt <= 100; attempt++) {
    const candidate =
      attempt === 1 ? baseSlug : `${baseSlug}-${attempt}`;

    let query = supabase
      .from('courses')
      .select('id')
      .eq('slug', candidate);

    if (excludeId) {
      query = query.neq('id', excludeId);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      throw new Error(`Could not check course slug: ${error.message}`);
    }

    if (!data) return candidate;
  }

  throw new Error('Could not generate a unique course slug.');
}

async function uploadThumbnail(
  supabase: Awaited<ReturnType<typeof createClient>>,
  formData: FormData,
) {
  const file = formData.get('thumbnail');

  if (!(file instanceof File) || file.size === 0) {
    return null;
  }

  if (!file.type.startsWith('image/')) {
    throw new Error('Please upload an image file.');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Thumbnail must be 5 MB or smaller.');
  }

  const safeName = file.name
    .replace(/[^a-zA-Z0-9.-]/g, '-')
    .replace(/-+/g, '-');

  const filePath = `${crypto.randomUUID()}-${safeName}`;

  const { error } = await supabase.storage
    .from('course-thumbnails')
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Thumbnail upload failed: ${error.message}`);
  }

  const { data } = supabase.storage
    .from('course-thumbnails')
    .getPublicUrl(filePath);

  return {
    path: filePath,
    url: data.publicUrl,
  };
}

async function uploadCoursePdfs(
  supabase: Awaited<ReturnType<typeof createClient>>,
  formData: FormData,
) {
  const files = formData
    .getAll('course_content_pdfs')
    .filter((item): item is File => item instanceof File && item.size > 0);

  if (files.length === 0) {
    return [];
  }

  const uploadedFiles: { path: string; name: string }[] = [];

  try {
    for (const file of files) {
      if (
        file.type !== 'application/pdf' ||
        !file.name.toLowerCase().endsWith('.pdf')
      ) {
        throw new Error(`${file.name} is not a valid PDF.`);
      }

      if (file.size > 20 * 1024 * 1024) {
        throw new Error(`${file.name} exceeds the 20 MB limit.`);
      }

      const safeName = file.name
        .replace(/[^a-zA-Z0-9.-]/g, '-')
        .replace(/-+/g, '-');

      const filePath = `${crypto.randomUUID()}-${safeName}`;

      const { error } = await supabase.storage
        .from('course-materials')
        .upload(filePath, file, {
          contentType: 'application/pdf',
          upsert: false,
        });

      if (error) {
        throw new Error(
          `Upload failed for ${file.name}: ${error.message}`,
        );
      }

      uploadedFiles.push({
        path: filePath,
        name: file.name,
      });
    }

    return uploadedFiles;
  } catch (error) {
    if (uploadedFiles.length > 0) {
      await supabase.storage
        .from('course-materials')
        .remove(uploadedFiles.map((file) => file.path));
    }

    throw error;
  }
}

function getCourseValues(formData: FormData) {
  const title = textValue(formData, 'title');

  const modeValue = textValue(formData, 'mode');
  const statusValue = textValue(formData, 'status');
  const currencyCode = textValue(formData, 'currency_code') || 'INR';
const onDemand = formData.get('on_demand') === 'on';

if (!SUPPORTED_CURRENCIES.includes(currencyCode)) {
  throw new Error('Please select a valid currency.');
}

  if (!title) {
    throw new Error('Course title is required.');
  }

  if (!COURSE_MODES.includes(modeValue as CourseMode)) {
    throw new Error('Please select a valid course mode.');
  }

  if (!COURSE_STATUSES.includes(statusValue as CourseStatus)) {
    throw new Error('Please select a valid course status.');
  }

  const price = textValue(formData, 'price_inr');
  const mrp = textValue(formData, 'mrp_inr');
  const duration = textValue(formData, 'duration_days');

  const priceValue = nullableNumber(price);
  const mrpValue = nullableNumber(mrp);
  const durationValue = nullableNumber(duration);

  if (
    (price && (priceValue === null || priceValue < 0)) ||
    (mrp && (mrpValue === null || mrpValue < 0))
  ) {
    throw new Error('Please enter valid non-negative prices.');
  }

  if (
    duration &&
    (durationValue === null ||
      !Number.isInteger(durationValue) ||
      durationValue < 1)
  ) {
    throw new Error('Duration must be a positive whole number of days.');
  }

  return {
    title,
    requestedSlug: textValue(formData, 'slug'),
    summary: nullableText(textValue(formData, 'summary')),
    description: nullableText(textValue(formData, 'description')),
    category_id: nullableText(textValue(formData, 'category_id')),
    standard_id: nullableText(textValue(formData, 'standard_id')),
    duration_days: durationValue,
   mode: modeValue as CourseMode,
price_inr: priceValue,
mrp_inr: mrpValue,
currency_code: currencyCode,
on_demand: onDemand,
    certificate: formData.get('certificate') === 'on',
    featured: formData.get('featured') === 'on',
    status: statusValue as CourseStatus,
  };
}

function revalidateCoursePages(slug?: string) {
  updateTag('courses');
  revalidatePath('/');
  revalidatePath('/courses');
  revalidatePath('/admin');
  revalidatePath('/admin/courses');

  if (slug) {
    revalidatePath(`/courses/${slug}`);
  }
}

export async function createCourseAction(formData: FormData) {
  const supabase = await requireAdmin();
 let uploadedPath: string | null = null;
let uploadedPdfPaths: string[] = [];
let slug = '';

  try {
    const values = getCourseValues(formData);

    slug = await getUniqueSlug(
      supabase,
      values.title,
      values.requestedSlug,
    );

    const thumbnail = await uploadThumbnail(supabase, formData);
    uploadedPath = thumbnail?.path ?? null;
   const coursePdfs = await uploadCoursePdfs(supabase, formData);
uploadedPdfPaths = coursePdfs.map((file) => file.path);

    const { error } = await supabase.from('courses').insert({
      title: values.title,
      slug,
      summary: values.summary,
      description: values.description,
      category_id: values.category_id,
      standard_id: values.standard_id,
      duration_days: values.duration_days,
      mode: values.mode,
      price_inr: values.price_inr,
      mrp_inr: values.mrp_inr,
      currency_code: values.currency_code,
on_demand: values.on_demand,
      certificate: values.certificate,
      featured: values.featured,
      status: values.status,
      thumbnail_url: thumbnail?.url ?? null,
      course_content_pdfs: coursePdfs,
    });

    if (error) throw new Error(error.message);
  } catch (error) {
    if (uploadedPath) {
      await supabase.storage
        .from('course-thumbnails')
        .remove([uploadedPath]);
    }
 if (uploadedPdfPaths.length > 0) {
  await supabase.storage
    .from('course-materials')
    .remove(uploadedPdfPaths);
}

    const message =
      error instanceof Error ? error.message : 'Could not create course.';

    redirect(
      `/admin/courses/new?error=${encodeURIComponent(message)}`,
    );
  }

  revalidateCoursePages(slug);
  redirect('/admin/courses?success=created');
}


export async function updateCourseAction(
  courseId: string,
  formData: FormData,
) {
  const supabase = await requireAdmin();

  let uploadedPath: string | null = null;
  let uploadedPdfPaths: string[] = [];
  let slug = '';

  try {
    const values = getCourseValues(formData);

    // Fetch existing documents, including legacy single-PDF fields.
    const { data: existingCourse, error: existingError } =
      await supabase
        .from('courses')
        .select(
          'course_content_pdfs, course_content_pdf_path, course_content_pdf_name',
        )
        .eq('id', courseId)
        .maybeSingle();

    if (existingError) {
      throw new Error(existingError.message);
    }

    if (!existingCourse) {
      throw new Error('Course not found.');
    }

    const storedPdfs = Array.isArray(
      existingCourse.course_content_pdfs,
    )
      ? (existingCourse.course_content_pdfs as {
          path: string;
          name: string;
        }[])
      : [];

    // Include an old single PDF if it has not already been migrated.
    const existingPdfs = [...storedPdfs];

    if (
      existingCourse.course_content_pdf_path &&
      !existingPdfs.some(
        (pdf) =>
          pdf.path === existingCourse.course_content_pdf_path,
      )
    ) {
      existingPdfs.push({
        path: existingCourse.course_content_pdf_path,
        name:
          existingCourse.course_content_pdf_name ??
          'Course document.pdf',
      });
    }

    slug = await getUniqueSlug(
      supabase,
      values.title,
      values.requestedSlug,
      courseId,
    );

    // Upload thumbnail.
    const thumbnail = await uploadThumbnail(supabase, formData);
    uploadedPath = thumbnail?.path ?? null;

    // Upload all newly selected PDFs.
    const coursePdfs = await uploadCoursePdfs(
      supabase,
      formData,
    );

    uploadedPdfPaths = coursePdfs.map((file) => file.path);

    // Identify documents selected for removal.
    const removePdfPaths = formData
      .getAll('remove_course_pdf')
      .filter(
        (value): value is string =>
          typeof value === 'string',
      );

    // Keep existing documents except those selected for removal.
    const updatedPdfs = [
      ...existingPdfs.filter(
        (pdf) => !removePdfPaths.includes(pdf.path),
      ),
      ...coursePdfs,
    ];

    const updateValues = {
      title: values.title,
      slug,
      summary: values.summary,
      description: values.description,
      category_id: values.category_id,
      standard_id: values.standard_id,
      duration_days: values.duration_days,
      mode: values.mode,
      price_inr: values.price_inr,
      mrp_inr: values.mrp_inr,
      currency_code: values.currency_code,
      on_demand: values.on_demand,
      certificate: values.certificate,
      featured: values.featured,
      status: values.status,

      ...(thumbnail
        ? { thumbnail_url: thumbnail.url }
        : {}),

      course_content_pdfs: updatedPdfs,

      // Clear old fields after migrating their data.
      course_content_pdf_path: null,
      course_content_pdf_name: null,
    };

    const { data, error } = await supabase
      .from('courses')
      .update(updateValues)
      .eq('id', courseId)
      .select('id')
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      throw new Error(
        'Course not found or update was not permitted.',
      );
    }

    // Delete only documents explicitly removed by the admin.
    if (removePdfPaths.length > 0) {
      const { error: deleteError } = await supabase.storage
        .from('course-materials')
        .remove(removePdfPaths);

      if (deleteError) {
        console.error(
          'Could not delete removed course documents:',
          deleteError.message,
        );
      }
    }
  } catch (error) {
    // Clean up newly uploaded files if the update fails.
    if (uploadedPath) {
      await supabase.storage
        .from('course-thumbnails')
        .remove([uploadedPath]);
    }

    if (uploadedPdfPaths.length > 0) {
      await supabase.storage
        .from('course-materials')
        .remove(uploadedPdfPaths);
    }

    const message =
      error instanceof Error
        ? error.message
        : 'Could not update course.';

    redirect(
      `/admin/courses/${courseId}/edit?error=${encodeURIComponent(message)}`,
    );
  }

  revalidateCoursePages(slug);

  redirect('/admin/courses?success=updated');
}


export async function deleteCourseAction(courseId: string) {
  const supabase = await requireAdmin();

  try {
    const { data: course, error } = await supabase
      .from('courses')
      .select(
        'id, slug, thumbnail_url, course_content_pdfs, course_content_pdf_path'
      )
      .eq('id', courseId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!course) throw new Error('Course not found.');

    // Collect all PDF paths.
    const pdfPaths: string[] = [];

    if (Array.isArray(course.course_content_pdfs)) {
      for (const pdf of course.course_content_pdfs as {
        path: string;
        name: string;
      }[]) {
        if (pdf.path) pdfPaths.push(pdf.path);
      }
    }

    if (
      course.course_content_pdf_path &&
      !pdfPaths.includes(course.course_content_pdf_path)
    ) {
      pdfPaths.push(course.course_content_pdf_path);
    }

    // Get thumbnail storage path.
    let thumbnailPath: string | null = null;

    if (course.thumbnail_url) {
      const marker = '/course-thumbnails/';
      const index = course.thumbnail_url.indexOf(marker);

      if (index !== -1) {
        thumbnailPath = decodeURIComponent(
          course.thumbnail_url
            .slice(index + marker.length)
            .split('?')[0]
        );
      }
    }

    // Delete course from Supabase database.
    const { error: deleteError } = await supabase
      .from('courses')
      .delete()
      .eq('id', courseId);

    if (deleteError) throw new Error(deleteError.message);

    // Delete thumbnail from Supabase Storage.
    if (thumbnailPath) {
      const { error } = await supabase.storage
        .from('course-thumbnails')
        .remove([thumbnailPath]);

      if (error) console.error('Thumbnail deletion failed:', error.message);
    }

    // Delete PDFs from Supabase Storage.
    if (pdfPaths.length > 0) {
      const { error } = await supabase.storage
        .from('course-materials')
        .remove(pdfPaths);

      if (error) console.error('PDF deletion failed:', error.message);
    }

    revalidateCoursePages(course.slug);

  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Could not delete course.';

    redirect(
      `/admin/courses?error=${encodeURIComponent(message)}`
    );
  }

  redirect('/admin/courses?success=deleted');
}



