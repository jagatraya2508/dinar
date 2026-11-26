const tabs = [
  ["kontak", "Kontak"],
  ["hero", "Hero"],
  ["about", "Tentang"],
  ["signature", "Sajian khas"],
  ["features", "Keunggulan"],
  ["promo", "Promo"],
  ["menu", "Menu"],
  ["gallery", "Galeri"],
  ["reviews", "Ulasan"],
  ["footer", "Footer"],
  ["users", "Pengguna"],
  ["password", "Kata sandi"],
];

const loginView = document.querySelector("#login");
const appView = document.querySelector("#app");
const panel = document.querySelector("#panel");
const panelTitle = document.querySelector("#panel-title");
const status = document.querySelector("#status");
const tabNav = document.querySelector("#tabs");
let content = null;
let current = "kontak";

function field(label, value, oninput, multiline, placeholder) {
  const wrap = document.createElement("label");
  wrap.className = "field";
  const name = document.createElement("span");
  name.textContent = label;
  const input = document.createElement(multiline ? "textarea" : "input");
  input.value = value ?? "";
  if (placeholder) input.placeholder = placeholder;
  input.addEventListener("input", () => oninput(input.value));
  wrap.append(name, input);
  return wrap;
}

const sectionLinks = ["#about", "#menu", "#gallery", "#contact"];

function asFooterLink(item, index) {
  if (item && typeof item === "object" && "label" in item) return item;
  if (typeof item === "string") {
    return { label: item, url: sectionLinks[index % sectionLinks.length] };
  }
  return { label: "", url: "" };
}

function imageField(label, value, onchange) {
  const box = document.createElement("div");
  box.className = "img-field";
  const img = document.createElement("img");
  img.alt = "";
  img.src = value ? "/" + value : "";
  const side = document.createElement("div");
  side.append(field(label, value || "", (next) => {
    onchange(next);
    img.src = next ? "/" + next : "";
  }));
  const file = document.createElement("input");
  file.type = "file";
  file.accept = "image/jpeg,image/png,image/webp,image/gif";
  file.addEventListener("change", async () => {
    const chosen = file.files && file.files[0];
    if (!chosen) return;
    status.textContent = "Mengunggah foto...";
    const body = new FormData();
    body.append("file", chosen);
    const response = await fetch("/api/upload", { method: "POST", body });
    const payload = await response.json();
    if (!response.ok) {
      status.textContent = payload.error || "Gagal mengunggah.";
      return;
    }
    onchange(payload.path);
    img.src = "/" + payload.path + "?t=" + Date.now();
    status.textContent = "Foto terunggah. Jangan lupa simpan.";
    render();
  });
  side.append(file);
  box.append(img, side);
  return box;
}

function hint(text) {
  const note = document.createElement("p");
  note.className = "hint";
  note.textContent = text;
  return note;
}

function card(title) {
  const box = document.createElement("article");
  box.className = "card";
  if (title) {
    const heading = document.createElement("h2");
    heading.textContent = title;
    box.append(heading);
  }
  return box;
}

function removeButton(onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "danger";
  button.textContent = "Hapus";
  button.addEventListener("click", () => {
    onClick();
    render();
  });
  return button;
}

function addButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "add";
  button.textContent = label;
  button.addEventListener("click", () => {
    onClick();
    render();
  });
  return button;
}

const editors = {
  kontak() {
    const box = card("Nomor dan akun");
    const grid = document.createElement("div");
    grid.className = "grid";
    grid.append(
      field("Telepon di header", content.phone, (value) => { content.phone = value; }),
      field("Link telepon (tel)", content.phoneTel, (value) => { content.phoneTel = value; }),
      field("WhatsApp (628...)", content.whatsapp, (value) => { content.whatsapp = value; }),
      field("Tulisan WhatsApp", content.contact.whatsappDisplay, (value) => { content.contact.whatsappDisplay = value; }),
      field("Instagram", content.contact.instagram, (value) => { content.contact.instagram = value; }),
      field("Link Instagram", content.contact.instagramUrl, (value) => { content.contact.instagramUrl = value; }),
      field("Email", content.contact.email, (value) => { content.contact.email = value; }),
      field("Jam buka", content.contact.hours, (value) => { content.contact.hours = value; })
    );
    box.append(grid, field("Alamat", content.contact.address, (value) => { content.contact.address = value; }, true));
    box.append(imageField("Logo warna", content.logo, (value) => { content.logo = value; }));
    box.append(imageField("Logo putih", content.logoWhite, (value) => { content.logoWhite = value; }));
    box.append(field("Judul bagian kontak", content.contact.title, (value) => { content.contact.title = value; }));
    box.append(field("Link peta", content.contact.mapUrl, (value) => { content.contact.mapUrl = value; }));
    box.append(imageField("Foto peta", content.contact.map, (value) => { content.contact.map = value; }));
    return box;
  },
  hero() {
    const box = card("Bagian atas");
    box.append(
      field("Teks kecil", content.hero.eyebrow, (value) => { content.hero.eyebrow = value; }),
      field("Judul besar", content.hero.title, (value) => { content.hero.title = value; }, true),
      field("Teks tombol Pesan Sekarang", content.hero.button, (value) => { content.hero.button = value; }, false, "Pesan Sekarang"),
      imageField("Foto latar", content.hero.image, (value) => { content.hero.image = value; })
    );
    return box;
  },
  about() {
    const box = card("Cerita");
    box.append(
      field("Judul", content.about.title, (value) => { content.about.title = value; }),
      field("Kalimat pembuka", content.about.since, (value) => { content.about.since = value; }),
      field("Paragraf", content.about.paragraphs.join("\n\n"), (value) => {
        content.about.paragraphs = value.split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean);
      }, true)
    );
    return box;
  },
  signature() {
    const wrap = document.createElement("div");
    wrap.append(field("Judul", content.signature.title, (value) => { content.signature.title = value; }));
    wrap.append(field("Subjudul", content.signature.subtitle, (value) => { content.signature.subtitle = value; }));
    content.signature.items.forEach((item, index) => {
      const box = card("Sajian " + (index + 1));
      box.append(
        field("Nama", item.title, (value) => { item.title = value; }, true),
        imageField("Foto", item.image, (value) => { item.image = value; }),
        removeButton(() => content.signature.items.splice(index, 1))
      );
      wrap.append(box);
    });
    wrap.append(addButton("Tambah sajian", () => {
      content.signature.items.push({ image: "", title: "Menu baru", alt: "Menu baru" });
    }));
    return wrap;
  },
  features() {
    const wrap = document.createElement("div");
    wrap.append(field("Judul", content.features.title, (value) => { content.features.title = value; }));
    content.features.items.forEach((item, index) => {
      const box = card("Poin " + (index + 1));
      box.append(
        field("Judul", item.title, (value) => { item.title = value; }),
        field("Keterangan", item.text, (value) => { item.text = value; }, true)
      );
      wrap.append(box);
    });
    return wrap;
  },
  promo() {
    const box = card("Promo");
    box.append(
      field("Teks kecil", content.promo.eyebrow, (value) => { content.promo.eyebrow = value; }),
      field("Judul", content.promo.headline, (value) => { content.promo.headline = value; }),
      field("Baris tambahan", content.promo.plus, (value) => { content.promo.plus = value; }),
      field("Label kupon", content.promo.codeLabel, (value) => { content.promo.codeLabel = value; }),
      field("Kode kupon", content.promo.code, (value) => { content.promo.code = value; }),
      field(
        "Pesan WhatsApp",
        content.promo.waText || "Halo Dinar Seafood, saya ingin pakai kupon {kode}.",
        (value) => { content.promo.waText = value; },
        true,
        "Halo Dinar Seafood, saya ingin pakai kupon {kode}."
      ),
      hint("Kalimat ini yang muncul di kotak pesan WhatsApp. Tulis {kode} supaya kode kupon terisi otomatis."),
      field("Teks tombol Pesan Sekarang", content.promo.button, (value) => { content.promo.button = value; }, false, "Pesan Sekarang"),
      field("Keterangan", content.promo.fine, (value) => { content.promo.fine = value; }, true),
      imageField("Foto", content.promo.image, (value) => { content.promo.image = value; })
    );
    return box;
  },
  menu() {
    const wrap = document.createElement("div");
    wrap.append(
      field("Judul", content.menu.title, (value) => { content.menu.title = value; }),
      field("Subjudul", content.menu.subtitle, (value) => { content.menu.subtitle = value; })
    );
    content.menu.categories.forEach((category, categoryIndex) => {
      const box = card("Kategori");
      box.append(field("Nama kategori", category.name, (value) => { category.name = value; }));
      category.items.forEach((item, itemIndex) => {
        const itemBox = card(item.name.split("\n")[0] || "Menu");
        itemBox.append(
          field("Nama", item.name, (value) => { item.name = value; item.alt = value; }, true),
          field("Harga", item.price, (value) => { item.price = value; }),
          imageField("Foto", item.image, (value) => { item.image = value; }),
          removeButton(() => category.items.splice(itemIndex, 1))
        );
        box.append(itemBox);
      });
      box.append(addButton("Tambah menu", () => {
        category.items.push({ name: "Menu baru", price: "Rp 0", image: "", alt: "Menu baru" });
      }));
      box.append(removeButton(() => content.menu.categories.splice(categoryIndex, 1)));
      wrap.append(box);
    });
    wrap.append(addButton("Tambah kategori", () => {
      content.menu.categories.push({ name: "Kategori baru", items: [] });
    }));
    return wrap;
  },
  gallery() {
    const wrap = document.createElement("div");
    wrap.append(field("Judul", content.gallery.title, (value) => { content.gallery.title = value; }));
    content.gallery.images.forEach((item, index) => {
      const box = card("Foto " + (index + 1));
      box.append(
        field("Keterangan", item.alt, (value) => { item.alt = value; }),
        imageField("Foto", item.src, (value) => { item.src = value; }),
        removeButton(() => content.gallery.images.splice(index, 1))
      );
      wrap.append(box);
    });
    wrap.append(addButton("Tambah foto", () => {
      content.gallery.images.push({ src: "", alt: "Foto tempat" });
    }));
    return wrap;
  },
  reviews() {
    const wrap = document.createElement("div");
    const colors = ["n", "e", "v", "k"];
    wrap.append(field("Judul", content.reviews.title, (value) => { content.reviews.title = value; }));
    content.reviews.items.forEach((item, index) => {
      const box = card(item.name || "Ulasan");
      box.append(
        field("Nama", item.name, (value) => {
          item.name = value;
          item.initial = (value.trim()[0] || "?").toUpperCase();
        }),
        field("Waktu", item.when, (value) => { item.when = value; }),
        field("Ulasan", item.text, (value) => { item.text = value; }, true),
        removeButton(() => content.reviews.items.splice(index, 1))
      );
      wrap.append(box);
    });
    wrap.append(addButton("Tambah ulasan", () => {
      const color = colors[content.reviews.items.length % colors.length];
      content.reviews.items.push({ initial: "A", color, name: "Nama", when: "Baru saja", text: "" });
    }));
    return wrap;
  },
  footer() {
    const wrap = document.createElement("div");
    wrap.append(
      field("Tagline", content.footer.tagline, (value) => { content.footer.tagline = value; }),
      field("Hak cipta", content.footer.copyright, (value) => { content.footer.copyright = value; })
    );
    content.footer.columns.forEach((column, index) => {
      column.links = (column.links || []).map(asFooterLink);
      const box = card("Kolom " + (index + 1));
      const note = document.createElement("p");
      note.className = "hint";
      note.textContent = "Isi link di samping teks. Pengunjung yang mengklik teks itu akan menuju ke link tersebut.";
      box.append(
        field("Judul kolom", column.title, (value) => { column.title = value; }),
        note
      );
      column.links.forEach((link, linkIndex) => {
        const row = document.createElement("div");
        row.className = "link-row";
        row.append(
          field("Teks", link.label, (value) => { link.label = value; }),
          field("Link", link.url, (value) => { link.url = value; }, false, "https://..."),
          removeButton(() => column.links.splice(linkIndex, 1))
        );
        box.append(row);
      });
      box.append(addButton("Tambah tautan", () => {
        column.links.push({ label: "", url: "" });
      }));
      wrap.append(box);
    });
    return wrap;
  },
  users() {
    const wrap = document.createElement("div");
    const list = card("Daftar admin");
    const listBody = document.createElement("div");
    listBody.textContent = "Memuat...";
    list.append(listBody);
    wrap.append(list);

    const box = card("Tambah admin");
    const form = document.createElement("form");
    const username = document.createElement("input");
    const password = document.createElement("input");
    username.required = true;
    username.maxLength = 32;
    username.autocomplete = "off";
    password.type = "password";
    password.required = true;
    password.minLength = 6;
    password.autocomplete = "new-password";
    form.append(
      fieldInput("Username", username),
      fieldInput("Kata sandi", password)
    );
    const button = document.createElement("button");
    button.type = "submit";
    button.className = "add";
    button.textContent = "Tambah admin";
    form.append(button);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      button.disabled = true;
      status.textContent = "Menyimpan...";
      try {
        const response = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: username.value.trim(), password: password.value }),
        });
        const payload = await readJson(response);
        status.textContent = response.ok ? "Admin baru sudah ditambahkan." : (payload.error || "Gagal menambah admin.");
        if (response.ok) render();
      } catch (err) {
        status.textContent = "Gagal menambah admin.";
      } finally {
        button.disabled = false;
      }
    });
    box.append(form);
    wrap.append(box);
    loadUsers(listBody);
    return wrap;
  },
  password() {
    const box = card("Ganti kata sandi akun ini");
    const form = document.createElement("form");
    const current = document.createElement("input");
    const next = document.createElement("input");
    current.type = "password";
    next.type = "password";
    current.required = true;
    next.required = true;
    next.minLength = 6;
    form.append(
      fieldInput("Kata sandi sekarang", current),
      fieldInput("Kata sandi baru", next)
    );
    const button = document.createElement("button");
    button.type = "submit";
    button.className = "add";
    button.textContent = "Ganti kata sandi";
    form.append(button);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const response = await fetch("/api/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current: current.value, next: next.value }),
      });
      const payload = await response.json();
      status.textContent = response.ok ? "Kata sandi sudah diganti." : (payload.error || "Gagal mengganti.");
      if (response.ok) form.reset();
    });
    box.append(form);
    return box;
  },
};

function fieldInput(label, input) {
  const wrap = document.createElement("label");
  wrap.className = "field";
  const name = document.createElement("span");
  name.textContent = label;
  wrap.append(name, input);
  return wrap;
}

async function readJson(response) {
  const text = await response.text();
  try {
    const payload = JSON.parse(text);
    if (payload && payload.error === "Tidak ditemukan.") {
      payload.error = "Server masih versi lama. Tutup jendelanya, lalu jalankan lagi python server.py.";
    }
    return payload;
  } catch (err) {
    return { error: "Server masih versi lama. Tutup jendelanya, lalu jalankan lagi python server.py." };
  }
}

async function loadUsers(listBody) {
  try {
    const response = await fetch("/api/users");
    const payload = await readJson(response);
    if (!response.ok) {
      listBody.textContent = payload.error || "Gagal memuat daftar admin.";
      return;
    }
    listBody.replaceChildren();
    payload.users.forEach((user) => {
      const row = document.createElement("div");
      row.className = "user-row";
      const name = document.createElement("span");
      name.textContent = user.self ? user.username + " (akun ini)" : user.username;
      row.append(name);
      if (!user.self) {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "danger";
        remove.textContent = "Hapus";
        remove.addEventListener("click", async () => {
          if (!window.confirm("Hapus admin " + user.username + "?")) return;
          const result = await fetch("/api/users/delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: user.username }),
          });
          const body = await result.json();
          status.textContent = result.ok ? "Admin dihapus." : (body.error || "Gagal menghapus.");
          if (result.ok) render();
        });
        row.append(remove);
      }
      listBody.append(row);
    });
  } catch (err) {
    listBody.textContent = "Gagal memuat daftar admin.";
  }
}

function render() {
  panel.replaceChildren(editors[current]());
  panelTitle.textContent = tabs.find((item) => item[0] === current)[1];
  tabNav.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === current);
  });
  document.querySelector("#save").hidden = current === "password" || current === "users";
}

function showApp() {
  loginView.hidden = true;
  appView.hidden = false;
  tabNav.replaceChildren();
  tabs.forEach(([id, label]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.dataset.tab = id;
    button.addEventListener("click", () => {
      current = id;
      status.textContent = "";
      render();
    });
    tabNav.append(button);
  });
  render();
}

document.querySelector("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const error = document.querySelector("#login-error");
  const button = event.currentTarget.querySelector("button");
  error.hidden = true;
  button.disabled = true;
  button.textContent = "Memeriksa...";
  try {
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: String(form.get("username") || "").trim(),
        password: form.get("password") || "",
      }),
    });
    const payload = await response.json();
    if (!response.ok) {
      error.hidden = false;
      error.textContent = payload.error || "Username atau kata sandi salah.";
      return;
    }
    content = await (await fetch("/api/content")).json();
    showApp();
  } catch (err) {
    error.hidden = false;
    error.textContent = "Tidak bisa masuk. Pastikan jalankan.bat masih terbuka, lalu muat ulang halaman.";
  } finally {
    button.disabled = false;
    button.textContent = "Masuk";
  }
});

function tidyFooterLinks() {
  const columns = content && content.footer && content.footer.columns;
  if (!Array.isArray(columns)) return;
  columns.forEach((column) => {
    column.links = (column.links || []).map((item, index) => {
      const link = asFooterLink(item, index);
      return {
        label: String(link.label || "").trim(),
        url: String(link.url || "").trim(),
      };
    }).filter((item) => item.label);
  });
}

document.querySelector("#save").addEventListener("click", async () => {
  tidyFooterLinks();
  status.textContent = "Menyimpan...";
  const response = await fetch("/api/content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(content),
  });
  const payload = await response.json().catch(() => ({}));
  status.textContent = response.ok ? "Perubahan tersimpan." : (payload.error || "Gagal menyimpan.");
  if (current === "footer") render();
});

document.querySelector("#logout").addEventListener("click", async () => {
  await fetch("/api/logout", { method: "POST" });
  location.reload();
});

fetch("/api/me")
  .then((response) => response.json())
  .then(async (me) => {
    if (!me.ok) return;
    content = await (await fetch("/api/content")).json();
    showApp();
  })
  .catch(() => {
    document.querySelector("#login-error").hidden = false;
    document.querySelector("#login-error").textContent = "Admin hanya bisa dibuka lewat server. Jalankan file jalankan.bat.";
  });
