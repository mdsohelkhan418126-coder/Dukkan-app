const categories = ['All', 'Food', 'Books', 'Electronics', 'Clothing'];

// ১. currentFilter এর একটি ডিফল্ট ভ্যালু সেট করতে হবে
let currentFilter = 'All';

const elements = {
  categoryFilters: document.getElementById('category-filters'),
};

function renderCategoryFilter() {
  // এলিমেন্টটি ডমে এক্সিস্ট করে কিনা তা চেক করে নেওয়া ভালো অভ্যাস
  if (!elements.categoryFilters) return;

  elements.categoryFilters.innerHTML = categories
    .map(
      cat => `
    <button onclick="setFilter('${cat}')" class="px-4 py-1.5 rounded-full text-sm transition-all border ${
      currentFilter === cat
        ? 'bg-info/10 border-info text-info'
        : 'bg-transparent border-slate-700 text-slate-400 hover:border-slate-500'
    }">${cat}</button>
  `,
    )
    .join('');
}

// ২. উইন্ডো অবজেক্টে ফাংশনটি সঠিকভাবে অ্যাসাইন করা হলো এবং প্যারামিটার নেওয়া হলো
window.setFilter = function (cat) {
  currentFilter = cat; // ফিল্টার আপডেট করা হলো
  renderCategoryFilter(); // নতুন স্টেট অনুযায়ী বাটন রি-রেন্ডার করা হলো
};

function init() {
  renderCategoryFilter();
}

init();
