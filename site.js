/* ============================================================
   OREMA SERVICES - PUBLIC WEBSITE
   SUPABASE LISTINGS + IMAGES + EMAIL INQUIRIES
   ============================================================ */


/* ============================================================
   SUPABASE CONFIG
   ============================================================ */

const SUPABASE_URL =
  'https://sfmmbjoamxlgxhxausiv.supabase.co';

const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmbW1iam9hbXhsZ3hoeGF1c2l2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3NDUyODMsImV4cCI6MjA5NDMyMTI4M30.N84kq1uZNOQjByvDlhekhlBPY4Mu0OwitxSst1PNgrk';

const supabaseClient =
  window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );


/* ============================================================
   WEB3FORMS CONFIG
   ============================================================ */

const WEB3FORMS_ACCESS_KEY =
  '333a8264-75f4-48a9-9e9f-8a07dc8ffb80';


/* ============================================================
   GLOBAL STATE
   ============================================================ */

let allListings = [];
let allImages = [];

let currentListing = null;
let currentImages = [];
let currentImageIndex = 0;


/* ============================================================
   HELPERS
   ============================================================ */

function $(selector) {
  return document.querySelector(selector);
}


function $$(selector) {
  return Array.from(
    document.querySelectorAll(selector)
  );
}


function esc(value) {

  return String(value ?? '')
    .replace(
      /[&<>'"]/g,
      char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#039;',
        '"': '&quot;'
      }[char])
    );

}


/* ============================================================
   CATEGORY
   ============================================================ */

function getFrontendCategory(category) {

  const value =
    String(category || '')
      .toLowerCase();

  if (value === 'car') {
    return 'automobile';
  }

  if (value === 'logistics') {
    return 'logistics';
  }

  return 'property';
}


function getCategoryLabel(category) {

  const type =
    getFrontendCategory(category);

  if (type === 'automobile') {
    return 'Automobile';
  }

  if (type === 'logistics') {
    return 'Logistics';
  }

  return 'Property';
}


/* ============================================================
   PRICE
   ============================================================ */

function formatPrice(price) {

  if (
    price === null ||
    price === undefined ||
    price === ''
  ) {

    return 'Price on request';

  }


  const number =
    Number(price);


  if (
    Number.isFinite(number)
  ) {

    return (
      '₦' +
      number.toLocaleString('en-NG')
    );

  }


  return String(price);

}


/* ============================================================
   LOAD LISTINGS
   ============================================================ */

async function loadListings() {

  const grid =
    $('#listingGrid');


  if (!grid) {

    console.error(
      'listingGrid was not found.'
    );

    return;

  }


  grid.innerHTML = `
    <div class="listing-loading">
      Loading listings...
    </div>
  `;


  try {

    /*
     * Load listings.
     */

    const {
      data: listings,
      error: listingsError
    } =
      await supabaseClient
        .from('listings')
        .select('*')
        .order(
          'created_at',
          {
            ascending: false
          }
        );


    if (listingsError) {
      throw listingsError;
    }


    /*
     * Load listing images.
     */

    const {
      data: images,
      error: imagesError
    } =
      await supabaseClient
        .from('listing_images')
        .select('*')
        .order(
          'sort_order',
          {
            ascending: true
          }
        );


    if (imagesError) {

      console.warn(
        'Could not load listing images:',
        imagesError
      );

      allImages = [];

    } else {

      allImages =
        images || [];

    }


    allListings =
      listings || [];


    console.log(
      'Listings loaded:',
      allListings
    );


    console.log(
      'Listing images loaded:',
      allImages
    );


    renderListings(
      'all'
    );


  } catch (error) {

    console.error(
      'Could not load listings:',
      error
    );


    grid.innerHTML = `
      <div class="listing-loading">

        <h3>
          Could not load listings
        </h3>

        <p>
          Please refresh the page and try again.
        </p>

      </div>
    `;

  }

}


/* ============================================================
   GET IMAGES FOR LISTING
   ============================================================ */

function getImagesForListing(
  listingId
) {

  return allImages
    .filter(
      image =>
        image.listing_id ===
        listingId
    )
    .sort(
      (a, b) =>
        (a.sort_order || 0) -
        (b.sort_order || 0)
    );

}


/* ============================================================
   DEFAULT IMAGE
   ============================================================ */

function getFirstImage(
  listingId
) {

  const images =
    getImagesForListing(
      listingId
    );


  if (
    images.length > 0
  ) {

    return images[0].image_url;

  }


  return 'img/bg-img/feature1.jpg';

}


/* ============================================================
   RENDER LISTINGS
   ============================================================ */

function renderListings(
  filter = 'all'
) {

  const grid =
    $('#listingGrid');


  if (!grid) {
    return;
  }


  let listings =
    allListings;


  if (
    filter !== 'all'
  ) {

    listings =
      allListings.filter(
        listing =>
          getFrontendCategory(
            listing.category
          ) === filter
      );

  }


  if (
    listings.length === 0
  ) {

    grid.innerHTML = `
      <div class="listing-loading">

        <h3>
          No listings available
        </h3>

        <p>
          There are currently no listings
          in this category.
        </p>

      </div>
    `;

    return;

  }


  grid.innerHTML =
    listings
      .map(
        listing =>
          createListingCard(
            listing
          )
      )
      .join('');


  grid
    .querySelectorAll(
      '[data-listing-id]'
    )
    .forEach(
      card => {

        card.addEventListener(
          'click',
          () => {

            openListing(
              card.dataset.listingId
            );

          }
        );

      }
    );

}


/* ============================================================
   LISTING CARD
   ============================================================ */

function createListingCard(
  listing
) {

  const image =
    getFirstImage(
      listing.id
    );


  const category =
    getFrontendCategory(
      listing.category
    );


  const categoryLabel =
    getCategoryLabel(
      listing.category
    );


  return `

    <article
      class="listing-card"
      data-listing-id="${esc(
        listing.id
      )}"
      tabindex="0"
    >

      <div
        class="listing-card__image-container"
      >

        <img
          src="${esc(image)}"
          alt="${esc(
            listing.title
          )}"
          loading="lazy"
          onerror="
            this.onerror=null;
            this.src='img/bg-img/feature1.jpg';
          "
        >

        <span
          class="listing-card__badge"
        >
          ${esc(categoryLabel)}
        </span>

      </div>


      <div
        class="listing-card__body"
      >

        <h3>
          ${esc(
            listing.title
          )}
        </h3>


        <p
          class="listing-card__location"
        >
          📍
          ${esc(
            listing.location ||
            'Location available on request'
          )}
        </p>


        ${
          listing.description
            ? `
              <p
                class="listing-card__description"
              >
                ${esc(
                  listing.description
                )}
              </p>
            `
            : ''
        }


        <div
          class="listing-card__footer"
        >

          <strong>
            ${esc(
              formatPrice(
                listing.price
              )
            )}
          </strong>

        </div>


        <span
          class="listing-card__view"
        >
          View listing →
        </span>

      </div>

    </article>

  `;

}


/* ============================================================
   OPEN LISTING
   ============================================================ */

function openListing(
  listingId
) {

  const listing =
    allListings.find(
      item =>
        item.id ===
        listingId
    );


  if (!listing) {

    console.error(
      'Listing not found:',
      listingId
    );

    return;

  }


  currentListing =
    listing;


  currentImages =
    getImagesForListing(
      listing.id
    );


  currentImageIndex =
    0;


  if (
    currentImages.length === 0
  ) {

    currentImages = [
      {
        image_url:
          'img/bg-img/feature1.jpg'
      }
    ];

  }


  $('#listingModalCategory')
    .textContent =
      getCategoryLabel(
        listing.category
      );


  $('#listingModalTitle')
    .textContent =
      listing.title ||
      'Untitled listing';


  $('#listingModalPrice')
    .textContent =
      formatPrice(
        listing.price
      );


  $('#listingModalLocation')
    .textContent =
      '📍 ' +
      (
        listing.location ||
        'Location available on request'
      );


  $('#listingModalStatus')
    .textContent =
      listing.status ||
      'Available';


  $('#listingModalDescription')
    .textContent =
      listing.description ||
      'No additional description provided.';


  renderListingThumbnails();


  showImage(0);


  const modal =
    $('#listingModal');


  if (!modal) {

    console.error(
      'listingModal not found.'
    );

    return;

  }


  modal.hidden =
    false;


  document.body.classList.add(
    'modal-open'
  );

}


/* ============================================================
   CLOSE LISTING
   ============================================================ */

function closeListing() {

  const modal =
    $('#listingModal');


  if (!modal) {
    return;
  }


  modal.hidden =
    true;


  document.body.classList.remove(
    'modal-open'
  );

}


/* ============================================================
   SHOW IMAGE
   ============================================================ */

function showImage(
  index
) {

  if (
    currentImages.length === 0
  ) {
    return;
  }


  if (
    index < 0
  ) {

    index =
      currentImages.length - 1;

  }


  if (
    index >=
    currentImages.length
  ) {

    index = 0;

  }


  currentImageIndex =
    index;


  const image =
    currentImages[
      currentImageIndex
    ];


  const mainImage =
    $('#listingMainImage');


  if (mainImage) {

    mainImage.src =
      image.image_url;


    mainImage.alt =
      currentListing
        ? currentListing.title
        : 'Listing image';

  }


  $$('.listing-thumbnail')
    .forEach(
      (thumbnail, thumbnailIndex) => {

        thumbnail.classList.toggle(
          'active',
          thumbnailIndex ===
          currentImageIndex
        );

      }
    );

}


/* ============================================================
   THUMBNAILS
   ============================================================ */

function renderListingThumbnails() {

  const container =
    $('#listingThumbnails');


  if (!container) {
    return;
  }


  container.innerHTML =
    currentImages
      .map(
        (image, index) => `

          <button
            type="button"
            class="listing-thumbnail ${
              index === 0
                ? 'active'
                : ''
            }"
            data-image-index="${index}"
            aria-label="View image ${
              index + 1
            }"
          >

            <img
              src="${esc(
                image.image_url
              )}"
              alt="Listing image ${
                index + 1
              }"
            >

          </button>

        `
      )
      .join('');


  container
    .querySelectorAll(
      '[data-image-index]'
    )
    .forEach(
      button => {

        button.addEventListener(
          'click',
          event => {

            event.stopPropagation();


            showImage(
              Number(
                button.dataset
                  .imageIndex
              )
            );

          }
        );

      }
    );

}


/* ============================================================
   OPEN INQUIRY
   ============================================================ */

function openInquiry(
  listing
) {

  const modal =
    $('#inquiryModal');


  if (!modal) {

    console.error(
      'Inquiry modal not found.'
    );

    return;

  }


  $('#inquiryListingId')
    .value =
      listing.id;


  $('#inquiryCategory')
    .textContent =
      getCategoryLabel(
        listing.category
      ) +
      ' Inquiry';


  $('#inquiryTitle')
    .textContent =
      listing.title ||
      'Listing';


  $('#inquiryPrice')
    .textContent =
      formatPrice(
        listing.price
      );


  const form =
    $('#inquiryForm');


  const success =
    $('#inquirySuccess');


  if (form) {

    form.hidden =
      false;


    form.reset();


    /*
     * reset() clears hidden
     * listing ID, so restore it.
     */

    $('#inquiryListingId')
      .value =
        listing.id;

  }


  if (success) {

    success.hidden =
      true;

  }


  modal.hidden =
    false;


  document.body.classList.add(
    'modal-open'
  );

}


/* ============================================================
   CLOSE INQUIRY
   ============================================================ */

function closeInquiry() {

  const modal =
    $('#inquiryModal');


  if (!modal) {
    return;
  }


  modal.hidden =
    true;


  document.body.classList.remove(
    'modal-open'
  );

}


/* ============================================================
   SEND EMAIL WITH WEB3FORMS
   ============================================================ */

async function sendInquiryEmail({
  listing,
  name,
  phone,
  email,
  message
}) {

  /*
   * Create the email payload.
   */

  const payload = {

    access_key:
      WEB3FORMS_ACCESS_KEY,

    subject:
      `New Orema Listing Inquiry - ${listing.title}`,

    from_name:
      'Orema Services Website',

    name:
      name,

    email:
      email || '',

    phone:
      phone,

    listing:
      listing.title,

    listing_id:
      listing.id,

    category:
      getCategoryLabel(
        listing.category
      ),

    price:
      formatPrice(
        listing.price
      ),

    location:
      listing.location ||
      'Not specified',

    message:
      message ||
      'No message provided.',

    botcheck:
      false

  };


  const response =
    await fetch(
      'https://api.web3forms.com/submit',
      {

        method: 'POST',

        headers: {

          'Content-Type':
            'application/json',

          'Accept':
            'application/json'

        },

        body:
          JSON.stringify(
            payload
          )

      }
    );


  const result =
    await response.json();


  if (
    !response.ok ||
    !result.success
  ) {

    console.error(
      'Web3Forms error:',
      result
    );


    throw new Error(
      result.message ||
      'Email could not be sent.'
    );

  }


  console.log(
    'Inquiry email sent successfully:',
    result
  );


  return result;

}


/* ============================================================
   SUBMIT INQUIRY
   ============================================================ */

async function submitInquiry(
  event
) {

  event.preventDefault();


  const listingId =
    $('#inquiryListingId')
      ?.value;


  const name =
    $('#inquiryName')
      ?.value
      .trim();


  const phone =
    $('#inquiryPhone')
      ?.value
      .trim();


  const email =
    $('#inquiryEmail')
      ?.value
      .trim();


  const message =
    $('#inquiryMessage')
      ?.value
      .trim();


  /*
   * Find listing.
   */

  const listing =
    allListings.find(
      item =>
        item.id ===
        listingId
    );


  if (!listing) {

    alert(
      'The listing information is missing. Please close this form and try again.'
    );

    return;

  }


  /*
   * Validation.
   */

  if (!name) {

    alert(
      'Please enter your name.'
    );

    return;

  }


  if (!phone) {

    alert(
      'Please enter your phone number.'
    );

    return;

  }


  /*
   * Prevent double submission.
   */

  const button =
    event.target.querySelector(
      'button[type="submit"]'
    );


  if (button) {

    button.disabled =
      true;

    button.textContent =
      'Sending...';

  }


  try {

    /*
     * ========================================================
     * 1. SAVE TO SUPABASE
     * ========================================================
     */

    const {
      error:
        supabaseError
    } =
      await supabaseClient
        .from('inquiries')
        .insert({

          listing_id:
            listingId,

          name:
            name,

          email:
            email ||
            null,

          phone:
            phone,

          message:
            message ||
            null

        });


    if (supabaseError) {

      console.error(
        'Supabase inquiry error:',
        supabaseError
      );


      throw new Error(
        'The inquiry could not be saved.'
      );

    }


    /*
     * ========================================================
     * 2. SEND EMAIL
     * ========================================================
     */

    await sendInquiryEmail({

      listing:
        listing,

      name:
        name,

      phone:
        phone,

      email:
        email,

      message:
        message

    });


    /*
     * ========================================================
     * SUCCESS
     * ========================================================
     */

    const form =
      $('#inquiryForm');


    if (form) {

      form.hidden =
        true;

    }


    const success =
      $('#inquirySuccess');


    if (success) {

      success.hidden =
        false;

    }


  } catch (error) {

    console.error(
      'Could not submit inquiry:',
      error
    );


    alert(
      'We could not send your inquiry. Please try again.'
    );


  } finally {

    if (button) {

      button.disabled =
        false;

      button.textContent =
        'Submit Inquiry';

    }

  }

}


/* ============================================================
   WHATSAPP
   ============================================================ */

function openWhatsApp(
  listing = currentListing
) {

  if (!listing) {
    return;
  }


  /*
   * Replace this with Orema's
   * real WhatsApp number.
   *
   * Example:
   * 2348012345678
   */

  const whatsappNumber =
    '2349023547743';


  const message =
    `Hello Orema Services.%0A%0A` +
    `I am interested in:%0A` +
    `${encodeURIComponent(
      listing.title
    )}%0A%0A` +
    `Price: ${encodeURIComponent(
      formatPrice(
        listing.price
      )
    )}%0A` +
    `Location: ${encodeURIComponent(
      listing.location ||
      'Not specified'
    )}`;


  window.open(
    `https://wa.me/${whatsappNumber}?text=${message}`,
    '_blank'
  );

}


/* ============================================================
   FILTERS
   ============================================================ */

$$('.filter')
  .forEach(
    button => {

      button.addEventListener(
        'click',
        () => {

          $$('.filter')
            .forEach(
              item =>
                item.classList.remove(
                  'active'
                )
            );


          button.classList.add(
            'active'
          );


          renderListings(
            button.dataset.filter ||
            'all'
          );

        }
      );

    }
  );


/* ============================================================
   LISTING MODAL
   ============================================================ */

$('#closeListingModal')
  ?.addEventListener(
    'click',
    closeListing
  );


$('#listingModal')
  ?.addEventListener(
    'click',
    event => {

      if (
        event.target ===
        $('#listingModal')
      ) {

        closeListing();

      }

    }
  );


/* ============================================================
   LISTING INQUIRY BUTTON
   ============================================================ */

$('#listingInquiryButton')
  ?.addEventListener(
    'click',
    () => {

      if (!currentListing) {
        return;
      }


      closeListing();


      openInquiry(
        currentListing
      );

    }
  );


/* ============================================================
   LISTING WHATSAPP
   ============================================================ */

$('#listingWhatsappButton')
  ?.addEventListener(
    'click',
    () => {

      openWhatsApp(
        currentListing
      );

    }
  );


/* ============================================================
   INQUIRY FORM
   ============================================================ */

$('#inquiryForm')
  ?.addEventListener(
    'submit',
    submitInquiry
  );


/* ============================================================
   CLOSE INQUIRY
   ============================================================ */

$('#closeInquiryModal')
  ?.addEventListener(
    'click',
    closeInquiry
  );


$('#closeSuccessBtn')
  ?.addEventListener(
    'click',
    closeInquiry
  );


$('#inquiryModal')
  ?.addEventListener(
    'click',
    event => {

      if (
        event.target ===
        $('#inquiryModal')
      ) {

        closeInquiry();

      }

    }
  );


/* ============================================================
   WHATSAPP FROM INQUIRY
   ============================================================ */

$('#whatsappInquiryBtn')
  ?.addEventListener(
    'click',
    () => {

      if (!currentListing) {
        return;
      }


      openWhatsApp(
        currentListing
      );

    }
  );


/* ============================================================
   MOBILE MENU
   ============================================================ */

$('.menu-button')
  ?.addEventListener(
    'click',
    event => {

      const nav =
        $('.nav-links');


      if (!nav) {
        return;
      }


      nav.classList.toggle(
        'open'
      );


      const isOpen =
        nav.classList.contains(
          'open'
        );


      event.currentTarget
        .setAttribute(
          'aria-expanded',
          String(isOpen)
        );

    }
  );


/* ============================================================
   CLOSE MOBILE NAV
   ============================================================ */

$$('.nav-links a')
  .forEach(
    link => {

      link.addEventListener(
        'click',
        () => {

          $('.nav-links')
            ?.classList.remove(
              'open'
            );


          $('.menu-button')
            ?.setAttribute(
              'aria-expanded',
              'false'
            );

        }
      );

    }
  );


/* ============================================================
   ESCAPE KEY
   ============================================================ */

document.addEventListener(
  'keydown',
  event => {

    if (
      event.key !==
      'Escape'
    ) {

      return;

    }


    const listingModal =
      $('#listingModal');


    const inquiryModal =
      $('#inquiryModal');


    if (
      listingModal &&
      !listingModal.hidden
    ) {

      closeListing();

      return;

    }


    if (
      inquiryModal &&
      !inquiryModal.hidden
    ) {

      closeInquiry();

    }

  }
);


/* ============================================================
   ENTER KEY ON LISTING CARD
   ============================================================ */

document.addEventListener(
  'keydown',
  event => {

    if (
      event.key !==
      'Enter'
    ) {

      return;

    }


    const card =
      event.target.closest(
        '[data-listing-id]'
      );


    if (!card) {
      return;
    }


    openListing(
      card.dataset.listingId
    );

  }
);


/* ============================================================
   YEAR
   ============================================================ */

const year =
  $('#year');


if (year) {

  year.textContent =
    new Date().getFullYear();

}


/* ============================================================
   START
   ============================================================ */

document.addEventListener(
  'DOMContentLoaded',
  () => {

    console.log(
      'Orema Services website started.'
    );


    loadListings();

  }
);
