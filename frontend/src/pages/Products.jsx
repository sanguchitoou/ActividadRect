import { Fragment, useEffect, useMemo, useState } from "react";
import { ArrowUpDown, Box, ChevronDown, ChevronUp, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Combobox } from "@/components/ui/combobox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const emptyProductForm = {
  name: "",
  category: "",
  stock: "0",
  price: "",
  status: "Estado",
  sku: ""
};

const statusFilterOptions = [
  { value: "all", label: "Todos los estados" },
  { value: "top", label: "Top" },
  { value: "stable", label: "Estable" },
  { value: "low", label: "Stock bajo" },
];

const categoryFilterOptions = [
  { value: "all", label: "Todas las categorias" },
  { value: "accesorios", label: "Accesorios" },
  { value: "tecnologia", label: "Tecnologia" },
  { value: "pantallas", label: "Pantallas" },
  { value: "conectividad", label: "Conectividad" },
  { value: "almacenamiento", label: "Almacenamiento" },
  { value: "audio", label: "Audio" },
  { value: "mobiliario", label: "Mobiliario" },
  { value: "video", label: "Video" },
  { value: "redes", label: "Redes" },
];

const sortOptions = [
  { value: "name-asc", label: "Nombre A-Z" },
  { value: "name-desc", label: "Nombre Z-A" },
  { value: "price-desc", label: "Precio mayor" },
  { value: "price-asc", label: "Precio menor" },
  { value: "stock-desc", label: "Stock mayor" },
  { value: "stock-asc", label: "Stock menor" },
];

const statusLabelMap = {
  top: "Top",
  stable: "Estable",
  low: "Bajo",
};

const badgeCellClassName = "inline-flex h-7 min-w-24 justify-center rounded-full px-3 text-center text-xs font-semibold";

const validateProductForm = (form) => {
  const errors = {};
  
  if (!form.name.trim()) {
    errors.name = "El nombre es requerido";
  }

    if (form.name.length <= 5 || form.name.length > 30) {
    errors.name = "ES MUY PEQUEÑO";
  }

  if (!form.status) {
    errors.status = "El estado es requerido";
  }

  return errors;
};

function Products() {
  const API_PRODUCTS = "http://localhost:3000/api/products";

  {/* AQUÍ SON LAS VARIABLES PARA EL CRUD */}
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState();
  const [price, setPrice] = useState();
  const [status, setStatus] = useState("");
  const [sku, setSku] = useState("");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedRowId, setExpandedRowId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [createForm, setCreateForm] = useState(emptyProductForm);
  const [editForm, setEditForm] = useState({ ...emptyProductForm, id: "" });
  const [createErrors, setCreateErrors] = useState({});
  const [editErrors, setEditErrors] = useState({});
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name-asc");

  const rowsPerPage = 10;

  const filteredProducts = useMemo(() => {
    const term = searchText.trim().toLowerCase();

    //Desde aquí da error, ya que es otra variable que estaba declara anates pero la quité
    const matches = products.filter((item) => {
      const bySearch =
        !term ||
        (item.name || "").toLowerCase().includes(term) ||
        (item.category || "").toLowerCase().includes(term) ||
        (item._id || "").toLowerCase().includes(term);

      const byStatus =
        statusFilter === "all" || item.status === statusFilter;

      const byCategory =
        categoryFilter === "all" ||
        (item.category || "").toLowerCase() === categoryFilter;

      return bySearch && byStatus && byCategory;
    });

    return [...matches].sort((first, second) => {
      switch (sortBy) {
        case "name-desc":
          return second.name.localeCompare(first.name, "es", { sensitivity: "base" });
        case "price-desc":
          return second.price - first.price;
        case "price-asc":
          return first.price - second.price;
        case "stock-desc":
          return second.stock - first.stock;
        case "stock-asc":
          return first.stock - second.stock;
        case "name-asc":
        default:
          return first.name.localeCompare(second.name, "es", { sensitivity: "base" });
      }
    });
  }, [products, searchText, statusFilter, categoryFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / rowsPerPage));
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredProducts.slice(start, start + rowsPerPage);
  }, [currentPage, filteredProducts]);

  const topCount = products.filter((item) => item.status === "top").length;
  const stableCount = products.filter((item) => item.status === "stable").length;
  const lowCount = products.filter((item) => item.status === "low").length;

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    setExpandedRowId(null);
  }, [currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, statusFilter, categoryFilter, sortBy]);

  const hasActiveFilters =
    searchText.trim().length > 0 ||
    statusFilter !== "all" ||
    categoryFilter !== "all" ||
    sortBy !== "name-asc";

  const toggleExpandRow = (rowId) => {
    setExpandedRowId((prev) => (prev === rowId ? null : rowId));
  };

  const requestDelete = (product) => {
    setDeleteTarget(product);
  };

  const openEditModal = (product) => {
    setEditForm({
      ...product,
      stock: String(product.stock),
      price: String(product.price),
    });
    setIsEditOpen(true);
  };

  //GET FUNCIONAL!!! Se ha utilizado userEffect para cargar los productos desde la API al montar el componente, y se maneja el estado de carga y errores adecuadamente
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await fetch(API_PRODUCTS, {
          credentials: "include",
        });

        const apiPayload = await response.json();

        if (!response.ok) {
          throw new Error(apiPayload?.message || "Error al obtener productos");
        }

        setProducts(apiPayload.data || []);
      } catch (error) {
        toast.error(error.message || "Error cargando productos");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  //POST FUNCIONAL!!!
  const handleCreateSubmit = async (event) => {
    event.preventDefault();
    const errors = validateProductForm(createForm);
    setCreateErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    const payload = {
      name: createForm.name,
      category: createForm.category,
      stock: createForm.stock,
      price: createForm.price,
      status: createForm.status,
      sku: createForm.sku
    };

    try {
      const response = await fetch(API_PRODUCTS, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const apiPayload = await response.json();

      if (!response.ok) {
        throw new Error(apiPayload?.message || "Error agregando producto");
      }

      setProducts((prev) => [...prev, apiPayload.data]);
      setIsCreateOpen(false);
      setCreateForm(emptyProductForm);
      toast.success("Producto creado correctamente");
    } catch (error) {
      toast.error(error.message || "No se pudo registrar el producto");
    }
  };

  //PUT FUNCIONAL!!!
  const handleEditSubmit = async (event) => {
    event.preventDefault();
    const errors = validateProductForm(editForm);
    setEditErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    const payload = {
      name: editForm.name,
      category: editForm.category,
      stock: editForm.stock,
      price: editForm.price,
      status: editForm.status,
      sku: editForm.sku
    };

    try {
      const response = await fetch(`${API_PRODUCTS}/${editForm._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const apiPayload = await response.json();

      if (!response.ok) {
        throw new Error(apiPayload?.message || "Error actualizando producto");
      }

      setProducts((prev) =>
        prev.map((item) =>
          item._id === editForm._id ? apiPayload.data : item
        )
      );

      setIsEditOpen(false);
      toast.success("Producto actualizado correctamente");
    } catch (error) {
      toast.error(error.message || "No se pudo actualizar");
    }
  };

  //DELETE FUNCIONAL!!! 
  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      const response = await fetch(`${API_PRODUCTS}/${deleteTarget._id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const apiPayload = await response.json();

      if (!response.ok) {
        throw new Error(apiPayload?.message || "Error eliminando producto");
      }

      setProducts((prev) =>
        prev.filter((item) => item._id !== deleteTarget._id)
      );

      setDeleteTarget(null);
      toast.success("Producto eliminado correctamente");
    } catch (error) {
      toast.error(error.message || "No se pudo eliminar");
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 pb-3">
      <div className="space-y-3 rounded-[28px] border border-white/8 bg-black/20 px-4 py-4 shadow-[0_16px_45px_rgba(0,0,0,0.18)] backdrop-blur-sm">
        <div className="grid gap-3 xl:grid-cols-[minmax(0,1.5fr)_220px_220px_230px_auto] ">
          <Button
            variant="outline"
            className="h-10 rounded-full bg-transparent px-4 text-sm font-semibold text-white hover:bg-[#000]/15 hover:text-white"
            onClick={() => setIsCreateOpen(true)}
          >
            Nueva materia
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-b border-white/10 pb-2">
          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              className="h-8 rounded-full px-3 text-white/60 hover:bg-white/10 hover:text-white"
              onClick={() => {
                setSearchText("");
                setStatusFilter("all");
                setCategoryFilter("all");
                setSortBy("name-asc");
              }}
            >
              Limpiar
            </Button>
          ) : null}
        </div>
      </div>

      <Card className="min-h-0 flex-1 border-white/10 bg-[#111111]/90 text-white shadow-[0_18px_50px_rgba(0,0,0,0.2)] backdrop-blur-sm">
        <CardContent className="flex min-h-0 flex-1 flex-col pt-3">
          <div className="scrollbar-invisible min-h-0 flex-1 overflow-auto rounded-2xl border border-white/10 bg-[#151515]">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-[#151515]">
                <TableRow className="border-white/10 bg-[#151515] hover:bg-[#151515]">
                  <TableHead className="text-white/45">Titulo</TableHead>
                  <TableHead className="text-white/45">Materia</TableHead>
                  <TableHead className="text-white/45">Fecha de entrega</TableHead>
                  <TableHead className="text-white/45">Prioridad</TableHead>
                  <TableHead className="text-white/45">Estados</TableHead>
                  <TableHead className="w-32 text-right text-white/45">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading
                  ? Array.from({ length: 6 }, (_, index) => (
                      <TableRow key={`loading-row-${index}`} className="border-white/10">
                        <TableCell><Skeleton className="h-4 w-4 rounded-sm bg-white/10" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16 bg-white/10" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-32 bg-white/10" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24 bg-white/10" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-32 bg-white/10" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20 bg-white/10" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20 rounded-full bg-white/10" /></TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1.5">
                            <Skeleton className="h-8 w-8 rounded-md bg-white/10" />
                            <Skeleton className="h-8 w-8 rounded-md bg-white/10" />
                            <Skeleton className="h-8 w-8 rounded-md bg-white/10" />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  : null}

                {paginatedProducts.map((item, index) => {
                  const cardinalId = (currentPage - 1) * rowsPerPage + index + 1;

                  return (
                    <Fragment key={`${item._id}-group`}>
                      <TableRow className={`border-white/10 hover:bg-white/4 ${expandedRowId === item._id ? "bg-white/4" : ""}`}>
                        <TableCell className="text-white/65">{item.name}</TableCell>
                        <TableCell className="font-medium text-white">
                          <span className="inline-flex items-center gap-2">
                            <Box className="h-4 w-4 text-[#822727]" />
                            {item.category}
                          </span>
                        </TableCell>
                        <TableCell className="text-white/65">{item.price}</TableCell>
                        <TableCell className="text-white/65">{item.sku}</TableCell>
                        <TableCell className="text-white/65">{item.status}</TableCell>
                        <TableCell> 
                        </TableCell>
                        <TableCell className="w-32 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              className="h-8 w-8 rounded-md border border-white/15 bg-transparent text-white/70 hover:bg-white/10 hover:text-white"
                              onClick={() => openEditModal(item)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              className="h-8 w-8 rounded-md border border-[#822727]/35 bg-[#822727]/10 text-[#ff8f8f] hover:bg-[#822727]/20 hover:text-[#ffb6b6]"
                              onClick={() => requestDelete(item)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>

                      {expandedRowId === item._id ? (
                        <TableRow className="border-white/10 bg-white/4">
                          <TableCell colSpan={8}>
                            <div className="grid gap-2 sm:grid-cols-3">
                              <div className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                                <p className="text-[11px] uppercase tracking-wider text-white/40">ID</p>
                                <p className="mt-1 text-sm text-white">{cardinalId}</p>
                              </div>
                              <div className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                                <p className="text-[11px] uppercase tracking-wider text-white/40">SKU</p>
                                <p className="mt-1 text-sm text-white">{item.sku || "N/A"}</p>
                              </div>
                              <div className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                                <p className="text-[11px] uppercase tracking-wider text-white/40">Stock</p>
                                <p className="mt-1 text-sm text-white">{item.stock}</p>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : null}
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="border border-white/10 bg-[#161616] text-white sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Nuevo producto</DialogTitle>
            <DialogDescription className="text-white/55">Ejemplo local sin API: crea un producto de prueba en memoria.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleCreateSubmit}>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="create-name">Título</Label>
                <Input
                  id="create-name"
                  className="h-11"
                  autoComplete="off"
                  value={createForm.name}
                  onChange={(event) => {
                    setCreateForm((prev) => ({ ...prev, name: event.target.value }));
                    if (createErrors.name) setCreateErrors((prev) => ({ ...prev, name: "" }));
                  }}
                  placeholder="Ej. El fin del mundo we"
                  aria-invalid={!!createErrors.name}
                />
                {createErrors.name && <p className="text-xs text-red-500">{createErrors.name}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="create-category">Materia</Label>
                <Input
                  id="create-category"
                  className="h-11"
                  autoComplete="off"
                  value={createForm.category}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, category: event.target.value }))}
                  placeholder="Ej. Sociales"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="create-stock">Descripción</Label>
                <Input
                  id="create-stock"
                  className="h-11"
                  autoComplete="off"
                  value={createForm.stock}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, stock: event.target.value }))}
                  placeholder="Buena materia"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="create-stock">Fecha de entrega</Label>
                <Input
                  id="create-price"
                  className="h-11"
                  autoComplete="off"
                  value={createForm.price}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, price: event.target.value }))}
                  placeholder="2007-21-12"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="create-status">Estado</Label>
                <Select 
                  value={createForm.status} 
                  onValueChange={(value) => {
                    setCreateForm((prev) => ({ ...prev, status: value }));
                    if (createErrors.status) setCreateErrors((prev) => ({ ...prev, status: "" }));
                  }}
                >
                  <SelectTrigger 
                    id="create-status" 
                    size="lg"
                    style={{ height: "44px", paddingTop: "10px", paddingBottom: "10px" }}
                    className="rounded-lg border-white/10 bg-black/20 text-white"
                    aria-invalid={!!createErrors.status}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-[#161616]">
                    <SelectItem value="Activo" className="text-white cursor-pointer hover:bg-white/10">Activo</SelectItem>
                    <SelectItem value="Cancelada" className="text-white cursor-pointer hover:bg-white/10">Cancelada</SelectItem>
                    <SelectItem value="Finalizado" className="text-white cursor-pointer hover:bg-white/10">Finalizado</SelectItem>
                  </SelectContent>
                </Select>
                {createErrors.status && <p className="text-xs text-red-500">{createErrors.status}</p>}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="create-sku">Prioridad</Label>
                <Select 
                  value={createForm.sku} 
                  onValueChange={(value) => {
                    setCreateForm((prev) => ({ ...prev, sku: value }));
                    if (createErrors.sku) setCreateErrors((prev) => ({ ...prev, sku: "" }));
                  }}
                >
                  <SelectTrigger 
                    id="create-sku" 
                    size="lg"
                    style={{ height: "44px", paddingTop: "10px", paddingBottom: "10px" }}
                    className="rounded-lg border-white/10 bg-black/20 text-white"
                    aria-invalid={!!createErrors.sku}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-[#161616]">
                    <SelectItem value="Alta" className="text-white cursor-pointer hover:bg-white/10">Alta</SelectItem>
                    <SelectItem value="Media" className="text-white cursor-pointer hover:bg-white/10">Media</SelectItem>
                    <SelectItem value="Baja" className="text-white cursor-pointer hover:bg-white/10">Baja</SelectItem>
                  </SelectContent>
                </Select>
                {createErrors.sku && <p className="text-xs text-red-500">{createErrors.sku}</p>}
              </div>
            </div>

            <Separator className="bg-white/10" />

            <div className="flex items-center justify-end gap-2">
              <Button type="button" variant="outline" className="h-11 px-5 text-black" onClick={() => setIsCreateOpen(false)}>Cancelar</Button>
              <Button type="submit" className="h-11 bg-[#822727] px-5 text-base hover:bg-[#9b2f2f]">Guardar materia</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="border border-white/10 bg-[#161616] text-white sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Editar producto</DialogTitle>
            <DialogDescription className="text-white/55">Ejemplo local sin API: edita y guarda cambios en memoria.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleEditSubmit}>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-name">Nombre</Label>
                <Input
                  id="edit-name"
                  className="h-11"
                  autoComplete="off"
                  value={editForm.name}
                  onChange={(event) => {
                    setEditForm((prev) => ({ ...prev, name: event.target.value }));
                    if (editErrors.name) setEditErrors((prev) => ({ ...prev, name: "" }));
                  }}
                  aria-invalid={!!editErrors.name}
                />
                {editErrors.name && <p className="text-xs text-red-500">{editErrors.name}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-category">Categoria</Label>
                <Input
                  id="edit-category"
                  className="h-11"
                  autoComplete="off"
                  value={editForm.category}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, category: event.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-stock">Stock</Label>
                <Input
                  id="edit-stock"
                  className="h-11"
                  type="number"
                  min="0"
                  value={editForm.stock}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, stock: event.target.value }))}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-price">Precio (USD)</Label>
                <Input
                  id="edit-price"
                  className="h-11"
                  type="number"
                  min="0"
                  step="0.01"
                  value={editForm.price}
                  onChange={(event) => {
                    setEditForm((prev) => ({ ...prev, price: event.target.value }));
                    if (editErrors.price) setEditErrors((prev) => ({ ...prev, price: "" }));
                  }}
                  aria-invalid={!!editErrors.price}
                />
                {editErrors.price && <p className="text-xs text-red-500">{editErrors.price}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-status">Estado</Label>
                <Select 
                  value={editForm.status} 
                  onValueChange={(value) => {
                    setEditForm((prev) => ({ ...prev, status: value }));
                    if (editErrors.status) setEditErrors((prev) => ({ ...prev, status: "" }));
                  }}
                >
                  <SelectTrigger 
                    id="edit-status" 
                    size="lg"
                    style={{ height: "44px", paddingTop: "10px", paddingBottom: "10px" }}
                    className="rounded-lg border-white/10 bg-black/20 text-white"
                    aria-invalid={!!editErrors.status}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-[#161616]">
                    <SelectItem value="Activo" className="text-white cursor-pointer hover:bg-white/10">Activo</SelectItem>
                    <SelectItem value="Cancelado" className="text-white cursor-pointer hover:bg-white/10">Cancelado</SelectItem>
                    <SelectItem value="Finalizao" className="text-white cursor-pointer hover:bg-white/10">Finalizao</SelectItem>
                  </SelectContent>  
                </Select>
                {editErrors.status && <p className="text-xs text-red-500">{editErrors.status}</p>}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-sku">SKU</Label>
                <Input
                  id="edit-sku"
                  className="h-11"
                  value={editForm.sku}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, sku: event.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-supplier">Proveedor</Label>
                <Input
                  id="edit-supplier"
                  className="h-11"
                  value={editForm.supplier}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, supplier: event.target.value }))}
                />
              </div>
            </div>

            <Separator className="bg-white/10" />

            <div className="flex items-center justify-end gap-2">
              <Button type="button" variant="outline" className="h-11 px-5" onClick={() => setIsEditOpen(false)}>Cancelar</Button>
              <Button type="submit" className="h-11 bg-[#822727] px-5 text-base hover:bg-[#9b2f2f]">Guardar cambios</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => (!open ? setDeleteTarget(null) : null)}>
        <AlertDialogContent className="border border-white/10 bg-[#161616] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar eliminacion</AlertDialogTitle>
            <AlertDialogDescription className="text-white/55">
              {`Estas seguro de eliminar ${deleteTarget?.name ?? "este producto"}? Esta accion no se puede deshacer.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="bg-transparent border-t-0">
            <AlertDialogCancel variant="outline" className="text-black hover:text-black">Cancelar</AlertDialogCancel>
            <AlertDialogAction className="bg-[#822727] hover:bg-[#9b2f2f]" onClick={confirmDelete}>
              Si, eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default Products;
