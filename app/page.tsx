"use client";

import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { ArrowRight, Check, ImagePlus, Search, ShieldCheck, Sparkles, Upload, X } from "lucide-react";

export default function Home() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState("");

  function acceptFile(selected?: File) {
    if (!selected) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setNotice("Please choose a JPG, PNG or WebP image.");
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setNotice("This image is larger than 10MB. Please choose a smaller file.");
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setNotice("");
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    acceptFile(event.target.files?.[0]);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    acceptFile(event.dataTransfer.files?.[0]);
  }

  function removeFile() {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setNotice("");
    if (inputRef.current) inputRef.current.value = "";
  }

  function beginSearch() {
    if (!file) {
      setNotice("Upload a product photo first.");
      return;
    }
    setNotice("Your image is ready. Live AI identification and supplier search will be enabled when the server integrations are configured.");
  }

  return (
    <main className="site-shell">
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#" aria-label="ReneMart home">
            <span className="brand-mark">r.</span>
            <span>ReneMart</span>
          </a>
          <span className="header-note">A simpler way to source what you want</span>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow"><Sparkles size={13} /> YOUR PERSONAL PRODUCT FINDER</span>
            <h1>See it.<br /><span>Upload it.</span><br />We'll help find it.</h1>
            <p className="hero-copy">
              Found something you love? Upload a photo and let us help identify the product
              and find supplier options. No browsing through endless catalogues.
            </p>
            <div className="hero-points">
              <span><i /> Search by photo</span>
              <span><i /> Supplier options</span>
              <span><i /> Shipping confirmed separately</span>
            </div>
          </div>

          <div className="upload-card" id="product-upload">
            <div className="upload-card-head">
              <div>
                <h2>What are you looking for?</h2>
                <p>Start with a clear photo of the product.</p>
              </div>
              <span className="step-tag">STEP 01 / 03</span>
            </div>

            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onChange}
              hidden
              aria-label="Choose a product photo"
            />

            <div
              className={`dropzone ${dragging ? "dragging" : ""}`}
              onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              {preview ? (
                <div className="preview-wrap">
                  <img className="preview-image" src={preview} alt="Selected product preview" />
                  <div className="preview-actions">
                    <span className="preview-name">{file?.name}</span>
                    <button className="text-button" type="button" onClick={removeFile}>Remove image</button>
                  </div>
                </div>
              ) : (
                <>
                  <span className="upload-icon"><ImagePlus size={22} /></span>
                  <strong>Drop your product photo here</strong>
                  <p>or choose an image from your device</p>
                  <button className="choose-button" type="button" onClick={() => inputRef.current?.click()}>
                    <Upload size={14} /> Choose photo
                  </button>
                  <span className="file-note">JPG, PNG or WebP · Maximum 10MB</span>
                </>
              )}
            </div>

            {notice && <div className="process-note" role="status"><Sparkles size={15} /><span>{notice}</span></div>}

            <button className="primary-button" type="button" onClick={beginSearch} style={{ width: "100%", marginTop: 16 }}>
              Find this product <ArrowRight size={15} />
            </button>
            <div className="process-note">
              <ShieldCheck size={15} />
              <span><b>No upfront commitment.</b> We'll show product pricing separately from shipping, which is confirmed before payment.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-heading">
            <h2>From photo to product options.</h2>
            <p>A straightforward sourcing experience. Share what you're looking for and review the options before placing an order.</p>
          </div>
          <div className="steps-grid">
            <article className="step-card">
              <span className="step-number">01</span>
              <h3>Share a photo</h3>
              <p>Upload a clear picture of the item you want. A product link or a few details can help with identification too.</p>
            </article>
            <article className="step-card">
              <span className="step-number">02</span>
              <h3>Review product options</h3>
              <p>We look for matching products and supplier options. Similar items are identified as alternatives, not exact matches.</p>
            </article>
            <article className="step-card">
              <span className="step-number">03</span>
              <h3>Confirm your order</h3>
              <p>Submit your details. Shipping is confirmed separately before you receive the final payment amount.</p>
            </article>
          </div>
          <div className="trust-row">
            <span><Check size={14} /> No inventory browsing</span>
            <span><Check size={14} /> Product price shown separately</span>
            <span><Check size={14} /> Shipping confirmed before payment</span>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-inner">
          <a className="brand" href="#"><span className="brand-mark">r.</span><span>ReneMart</span></a>
          <span>Product sourcing, made simpler.</span>
          <span>© {new Date().getFullYear()} ReneMart</span>
        </div>
      </footer>
    </main>
  );
}
