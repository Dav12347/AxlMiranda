import React, { useState, useRef } from 'react';
import { 
  X, 
  ShieldCheck, 
  Truck, 
  Wrench, 
  Share2, 
  BadgeCheck, 
  Pencil, 
  Save, 
  Upload, 
  Trash2, 
  Link, 
  Image as ImageIcon 
} from 'lucide-react';
import { Tire, Rim } from '../types';

interface ProductDetailModalProps {
  product: Tire | Rim | null;
  onClose: () => void;
  onUpdateProduct?: (updatedProduct: Tire | Rim) => void;
}

export default function ProductDetailModal({ product, onClose, onUpdateProduct }: ProductDetailModalProps) {
  if (!product) return null;

  const isTire = 'code' in product;
  const initialTitle = isTire ? `${product.brand} ${product.model}` : `Rin Deportivo ${product.size}`;
  
  // Use state to handle if we are editing
  const [isEditing, setIsEditing] = useState(false);

  // Form states
  const [editBrand, setEditBrand] = useState(isTire ? (product as Tire).brand : '');
  const [editModel, setEditModel] = useState(isTire ? (product as Tire).model : '');
  const [editPrice, setEditPrice] = useState(product.price);
  const [editSize, setEditSize] = useState(product.size);
  const [editFeatures, setEditFeatures] = useState(!isTire ? (product as Rim).features || '' : '');
  const [editNotes, setEditNotes] = useState(isTire ? (product as Tire).notes || '' : '');
  const [editBoltPattern, setEditBoltPattern] = useState(!isTire ? (product as Rim).boltPattern : '');
  const [editDiameter, setEditDiameter] = useState(!isTire ? (product as Rim).diameter : 15);
  const [editImage, setEditImage] = useState(product.image || '');
  const [imageInputMode, setImageInputMode] = useState<'upload' | 'url'>('upload');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Use high-quality visual representation
  const getImage = () => {
    if (editImage) {
      return editImage;
    }
    
    if (isTire) {
      if (product.brand.toLowerCase() === 'cooper') {
        return 'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&q=80&w=600';
      }
      if (product.brand.toLowerCase() === 'general' || product.brand.toLowerCase() === 'roadtrack') {
        return 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&q=80&w=600';
      }
      return 'https://images.unsplash.com/photo-1615887023516-9b6bcd559e87?auto=format&fit=crop&q=80&w=600';
    } else {
      return '/src/assets/images/sports_rim_showcase_1784518322896.jpg';
    }
  };

  const handleShare = () => {
    const text = `Mira este producto en SuperLlantax Miranda: ${initialTitle} por $${product.price.toLocaleString('es-MX')} MXN. ¡Está genial!`;
    if (navigator.share) {
      navigator.share({
        title: 'SuperLlantax Miranda',
        text: text,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(`${text} ${window.location.href}`);
      alert('¡Enlace de producto copiado al portapapeles!');
    }
  };

  // Image upload and compress (max 400px to optimize localStorage size)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 400;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.85);
          setEditImage(compressedBase64);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!onUpdateProduct) return;

    if (isTire) {
      const updatedTire: Tire = {
        ...product as Tire,
        brand: editBrand,
        model: editModel,
        price: editPrice,
        size: editSize,
        notes: editNotes,
        image: editImage || undefined,
      };
      onUpdateProduct(updatedTire);
    } else {
      const updatedRim: Rim = {
        ...product as Rim,
        price: editPrice,
        size: editSize,
        boltPattern: editBoltPattern,
        diameter: editDiameter,
        features: editFeatures,
        image: editImage,
      };
      onUpdateProduct(updatedRim);
    }

    setIsEditing(false);
    alert('¡Cambios guardados con éxito en tu catálogo local!');
  };

  const handleResetImage = () => {
    setEditImage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-3xl bg-zinc-950 border border-zinc-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] md:max-h-[85vh]">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 text-zinc-400 hover:text-white bg-zinc-900/60 backdrop-blur-md rounded-full transition-colors cursor-pointer border border-zinc-800/50"
          aria-label="Cerrar modal"
          id="close-detail-modal-btn"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Image Section */}
        <div className="w-full md:w-1/2 bg-zinc-950 relative flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-zinc-900 min-h-[250px] md:min-h-full">
          <img
            src={getImage()}
            alt={initialTitle}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover max-h-[280px] md:max-h-full"
          />
          
          {/* Decorative gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent md:hidden" />
          
          {isEditing && (
            <div className="absolute inset-x-0 bottom-0 p-4 bg-zinc-950/90 border-t border-zinc-900 backdrop-blur-md space-y-3">
              <p className="text-[10px] text-red-500 font-black uppercase tracking-wider">Modificar Imagen del Rin</p>
              
              <div className="flex gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setImageInputMode('upload')}
                  className={`flex-1 py-1.5 px-3 rounded-lg border transition ${
                    imageInputMode === 'upload' 
                      ? 'bg-red-600 text-white border-red-500' 
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800'
                  }`}
                >
                  Subir Archivo
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode('url')}
                  className={`flex-1 py-1.5 px-3 rounded-lg border transition ${
                    imageInputMode === 'url' 
                      ? 'bg-red-600 text-white border-red-500' 
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800'
                  }`}
                >
                  Pegar URL
                </button>
              </div>

              {imageInputMode === 'upload' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 rounded-xl py-2 px-3 flex items-center justify-center gap-1.5 text-xs text-white font-bold cursor-pointer transition"
                  >
                    <Upload className="w-3.5 h-3.5 text-red-500" />
                    Seleccionar Foto
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  {editImage && (
                    <button
                      type="button"
                      onClick={handleResetImage}
                      className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-red-500 p-2 rounded-xl transition"
                      title="Quitar imagen modificada"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Link className="absolute left-3 top-2.5 w-3.5 h-3.5 text-zinc-500" />
                    <input
                      type="text"
                      placeholder="https://ejemplo.com/rin.jpg"
                      value={editImage}
                      onChange={(e) => setEditImage(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800/80 rounded-xl py-2 pl-9 pr-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
                    />
                  </div>
                  {editImage && (
                    <button
                      type="button"
                      onClick={handleResetImage}
                      className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-red-500 p-2.5 rounded-xl transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
              <p className="text-[9px] text-zinc-500 text-center">
                Sugerencia: ¡Sube la foto del rin que compartiste para verlo en el catálogo!
              </p>
            </div>
          )}
        </div>

        {/* Product Info Section */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-6">
            
            {/* Header / Title Editing or View */}
            {!isEditing ? (
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-black text-red-500 bg-red-600/10 border border-red-900/30 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      {isTire ? 'Llanta Deportiva' : `Rin deportivo ${editDiameter}"`}
                    </span>
                    {!isTire && (
                      <span className="text-[10px] font-mono font-bold text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-full uppercase">
                        Juego Completo
                      </span>
                    )}
                  </div>
                  
                  {onUpdateProduct && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center gap-1 text-[10px] font-black uppercase text-red-500 hover:text-red-400 bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-800/60 transition cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" /> Editar Rin
                    </button>
                  )}
                </div>
                <h2 className="text-xl md:text-2xl font-black italic text-white leading-tight tracking-tight uppercase mt-2">
                  {isTire ? `${editBrand} ${editModel}` : `Rin Deportivo ${editSize}`}
                </h2>
                {isTire && (
                  <p className="text-sm text-zinc-500 font-mono mt-1">
                    Código: <span className="text-zinc-200 font-bold">{product.code}</span>
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3 bg-zinc-900/40 p-4 rounded-2xl border border-zinc-900">
                <p className="text-xs text-red-500 font-black uppercase tracking-wider">Editar Datos del Rin</p>
                
                {isTire ? (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-zinc-500 uppercase font-bold">Marca</label>
                      <input
                        type="text"
                        value={editBrand}
                        onChange={(e) => setEditBrand(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-zinc-500 uppercase font-bold">Modelo</label>
                      <input
                        type="text"
                        value={editModel}
                        onChange={(e) => setEditModel(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-red-600"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-zinc-500 uppercase font-bold">Medida de Rin</label>
                      <input
                        type="text"
                        value={editSize}
                        onChange={(e) => setEditSize(e.target.value)}
                        placeholder="Ej: 14x8"
                        className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-red-600 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-zinc-500 uppercase font-bold">Barrenación</label>
                      <input
                        type="text"
                        value={editBoltPattern}
                        onChange={(e) => setEditBoltPattern(e.target.value)}
                        placeholder="Ej: 6-139.7"
                        className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-red-600 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-zinc-500 uppercase font-bold">Diámetro (Pulgadas)</label>
                      <input
                        type="number"
                        value={editDiameter}
                        onChange={(e) => setEditDiameter(parseInt(e.target.value) || 15)}
                        className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-red-600 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-zinc-500 uppercase font-bold">Tipo / Características</label>
                      <input
                        type="text"
                        value={editFeatures}
                        onChange={(e) => setEditFeatures(e.target.value)}
                        placeholder="Ej: Estrella 8 Brazos"
                        className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-red-600"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Price section */}
            <div className="bg-zinc-900 border border-zinc-800/80 p-4 rounded-3xl">
              <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Precio del Artículo</p>
              
              {!isEditing ? (
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-2xl md:text-3xl font-black text-red-500 font-mono">
                    ${editPrice.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-sm font-bold text-zinc-400">MXN</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-zinc-500 text-lg font-bold font-mono">$</span>
                  <input
                    type="number"
                    value={editPrice}
                    onChange={(e) => setEditPrice(parseFloat(e.target.value) || 0)}
                    className="bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-lg text-red-500 font-black font-mono w-full focus:outline-none focus:border-red-600"
                  />
                  <span className="text-xs font-bold text-zinc-400 font-mono">MXN</span>
                </div>
              )}

              <p className="text-[10px] text-green-400 font-bold mt-1 flex items-center gap-1">
                <BadgeCheck className="w-3.5 h-3.5" /> IVA incluido • Montaje gratuito en taller
              </p>
            </div>

            {/* Specs Grid (Only show when not editing for clarity) */}
            {!isEditing && (
              <div className="space-y-3">
                <h4 className="text-xs text-zinc-400 font-black uppercase tracking-wider">Especificaciones Técnicas</h4>
                <div className="grid grid-cols-2 gap-3.5">
                  {isTire ? (
                    <>
                      <div className="bg-zinc-900/20 p-2.5 rounded-2xl border border-zinc-900">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold">Medida</p>
                        <p className="text-xs font-bold text-zinc-200 mt-0.5">{editSize}</p>
                      </div>
                      <div className="bg-zinc-900/20 p-2.5 rounded-2xl border border-zinc-900">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold">Sucursal</p>
                        <p className="text-xs font-bold text-zinc-200 mt-0.5">{product.branch}</p>
                      </div>
                      <div className="bg-zinc-900/20 p-2.5 rounded-2xl border border-zinc-900 col-span-2">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold">Características</p>
                        <p className="text-xs text-zinc-300 mt-0.5">{editNotes || 'Excelente tracción y durabilidad ideal para carretera y ciudad.'}</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="bg-zinc-900/20 p-2.5 rounded-2xl border border-zinc-900">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold">Medida de Rin</p>
                        <p className="text-xs font-bold text-zinc-200 mt-0.5">{editSize}</p>
                      </div>
                      <div className="bg-zinc-900/20 p-2.5 rounded-2xl border border-zinc-900">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold">Barrenación</p>
                        <p className="text-xs font-bold text-zinc-200 mt-0.5">{editBoltPattern}</p>
                      </div>
                      <div className="bg-zinc-900/20 p-2.5 rounded-2xl border border-zinc-900">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold">Diámetro</p>
                        <p className="text-xs font-bold text-zinc-200 mt-0.5">{editDiameter} pulgadas</p>
                      </div>
                      <div className="bg-zinc-900/20 p-2.5 rounded-2xl border border-zinc-900">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold">Acabado / Notas</p>
                        <p className="text-xs font-bold text-zinc-200 mt-0.5">{editFeatures || 'Deportivo Premium'}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Extra Service Perks */}
            <div className="flex gap-4 items-center justify-around text-center py-3 border-y border-zinc-900">
              <div className="flex flex-col items-center">
                <Truck className="w-5 h-5 text-red-500" />
                <span className="text-[9px] text-zinc-400 mt-1 uppercase font-bold">Entrega Express</span>
              </div>
              <div className="flex flex-col items-center">
                <Wrench className="w-5 h-5 text-red-500" />
                <span className="text-[9px] text-zinc-400 mt-1 uppercase font-bold">Instalación Gratis</span>
              </div>
              <div className="flex flex-col items-center">
                <ShieldCheck className="w-5 h-5 text-red-500" />
                <span className="text-[9px] text-zinc-400 mt-1 uppercase font-bold">Garantía</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 mt-6 pt-4 border-t border-t-zinc-900">
            {!isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleShare}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-black uppercase tracking-wider transition-all cursor-pointer bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-white border border-zinc-800"
                  title="Compartir producto"
                  id="share-product-btn"
                >
                  <Share2 className="w-5 h-5" />
                  <span>Compartir</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-black uppercase tracking-wider transition-all cursor-pointer bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/10"
                  id="modal-close-btn"
                >
                  <span>Cerrar</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-black uppercase tracking-wider transition-all cursor-pointer bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white border border-zinc-800"
                >
                  <span>Cancelar</span>
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-black uppercase tracking-wider transition-all cursor-pointer bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/10"
                >
                  <Save className="w-4 h-4" />
                  <span>Guardar</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
