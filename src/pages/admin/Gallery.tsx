import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Image, X, ChevronLeft, ChevronRight } from "lucide-react";

export default function AdminGallery() {
  const { data: photos } = trpc.gallery.list.useQuery();
  const [lightbox, setLightbox] = useState<{ index: number; url: string } | null>(null);

  const allPhotos = (photos || []).map((p) => p.fileUrl).filter(Boolean);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Event Gallery</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {(photos || []).map((photo, idx) => (
          <button key={photo.id} onClick={() => setLightbox({ index: idx, url: photo.fileUrl })}
            className="group relative aspect-square rounded-xl overflow-hidden bg-[#1E293B] border border-white/[0.06] hover:border-[#6366F1]/30 transition-all">
            <img src={photo.fileUrl} alt={photo.title || "Gallery"} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="absolute bottom-3 left-3 right-3">
                <p className="text-xs text-white/90 font-medium truncate">{photo.title || "Untitled"}</p>
              </div>
            </div>
          </button>
        ))}
        {(!photos || photos.length === 0) && (
          <div className="col-span-full py-12 text-center text-sm text-[#64748B]">
            <Image className="w-8 h-8 mx-auto mb-2 opacity-40" />No photos yet
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
          onClick={() => setLightbox(null)}>
          <button className="absolute top-4 right-4 p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10">
            <X className="w-6 h-6" />
          </button>
          {lightbox.index > 0 && (
            <button onClick={(e) => { e.stopPropagation(); setLightbox({ index: lightbox.index - 1, url: allPhotos[lightbox.index - 1] }); }}
              className="absolute left-4 p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10">
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}
          {lightbox.index < allPhotos.length - 1 && (
            <button onClick={(e) => { e.stopPropagation(); setLightbox({ index: lightbox.index + 1, url: allPhotos[lightbox.index + 1] }); }}
              className="absolute right-4 p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10">
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
          <img src={lightbox.url} alt="Gallery" className="max-w-full max-h-[85vh] rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
          <p className="absolute bottom-4 text-sm text-white/60">{lightbox.index + 1} / {allPhotos.length}</p>
        </div>
      )}
    </div>
  );
}
