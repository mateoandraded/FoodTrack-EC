"""
Validadores de seguridad para imágenes subidas por usuarios.
Previene ataques de image bombs, malware y archivos corruptos.
"""
from django.core.exceptions import ValidationError
from PIL import Image
import io
import os


# Configuración de límites
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
MAX_IMAGE_PIXELS = 50_000_000  # 50 megapixeles (evita image bombs)
ALLOWED_FORMATS = ['JPEG', 'PNG', 'JPG', 'WEBP']
ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']


class ImageSecurityValidator:
    """
    Validador completo de seguridad para imágenes.

    Protege contra:
    - Image bombs (imágenes diseñadas para consumir RAM)
    - Archivos maliciosos disfrazados de imágenes
    - Metadata maliciosa (EXIF con scripts)
    - Archivos corruptos que crashean PIL
    """

    @staticmethod
    def validate_file_size(file) -> None:
        """Valida que el archivo no exceda el tamaño máximo"""
        if file.size > MAX_FILE_SIZE:
            raise ValidationError(
                f"Imagen demasiado grande. Tamaño máximo: {MAX_FILE_SIZE / (1024*1024):.1f}MB, "
                f"recibido: {file.size / (1024*1024):.1f}MB"
            )

    @staticmethod
    def validate_extension(file) -> None:
        """Valida la extensión del archivo"""
        ext = os.path.splitext(file.name)[1].lower()
        if ext not in ALLOWED_EXTENSIONS:
            raise ValidationError(
                f"Formato de archivo no permitido: {ext}. "
                f"Formatos permitidos: {', '.join(ALLOWED_EXTENSIONS)}"
            )

    @staticmethod
    def validate_image_format(file) -> Image.Image:
        """
        Valida que el archivo sea una imagen válida.

        Returns:
            PIL.Image object si es válido

        Raises:
            ValidationError si el archivo no es una imagen válida
        """
        try:
            # Protección contra image bombs
            Image.MAX_IMAGE_PIXELS = MAX_IMAGE_PIXELS

            # Intentar abrir la imagen
            img = Image.open(file)

            # Verificar que sea un formato permitido
            if img.format not in ALLOWED_FORMATS:
                raise ValidationError(
                    f"Formato de imagen no soportado: {img.format}. "
                    f"Formatos permitidos: {', '.join(ALLOWED_FORMATS)}"
                )

            # Verificar la imagen (detecta archivos corruptos)
            img.verify()

            # Re-abrir después de verify (verify() cierra el archivo)
            file.seek(0)
            img = Image.open(file)

            # Validar dimensiones razonables
            width, height = img.size
            if width < 50 or height < 50:
                raise ValidationError(
                    f"Imagen demasiado pequeña: {width}x{height}. "
                    f"Mínimo requerido: 50x50 píxeles"
                )

            if width > 10000 or height > 10000:
                raise ValidationError(
                    f"Imagen demasiado grande: {width}x{height}. "
                    f"Máximo permitido: 10000x10000 píxeles"
                )

            return img

        except ValidationError:
            raise
        except Exception as e:
            raise ValidationError(
                f"El archivo no es una imagen válida o está corrupto: {str(e)}"
            )

    @staticmethod
    def sanitize_image(file, output_format='JPEG') -> bytes:
        """
        Sanitiza una imagen eliminando metadata potencialmente peligrosa
        y re-codificándola para limpiarla.

        Args:
            file: Archivo de imagen a sanitizar
            output_format: Formato de salida (JPEG por defecto)

        Returns:
            bytes: Imagen sanitizada en formato bytes

        Raises:
            ValidationError si la imagen no puede ser procesada
        """
        try:
            # Abrir imagen
            img = Image.open(file)

            # Convertir a RGB si es necesario (JPEG no soporta transparencia)
            if output_format == 'JPEG' and img.mode in ('RGBA', 'LA', 'P'):
                # Crear fondo blanco
                background = Image.new('RGB', img.size, (255, 255, 255))
                if img.mode == 'P':
                    img = img.convert('RGBA')
                background.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
                img = background

            # Crear buffer en memoria
            output_buffer = io.BytesIO()

            # Guardar sin metadata (limpia EXIF potencialmente malicioso)
            img.save(
                output_buffer,
                format=output_format,
                quality=85,  # Calidad razonable
                optimize=True,  # Optimizar tamaño
                exif=b''  # Sin metadata EXIF
            )

            # Obtener bytes
            output_buffer.seek(0)
            return output_buffer.read()

        except Exception as e:
            raise ValidationError(
                f"Error al sanitizar imagen: {str(e)}"
            )

    @classmethod
    def validate_and_sanitize(cls, file) -> bytes:
        """
        Pipeline completo de validación y sanitización.

        Args:
            file: Archivo subido por el usuario

        Returns:
            bytes: Imagen validada y sanitizada

        Raises:
            ValidationError: Si la validación falla
        """
        # 1. Validar tamaño de archivo
        cls.validate_file_size(file)

        # 2. Validar extensión
        cls.validate_extension(file)

        # 3. Validar formato de imagen
        file.seek(0)
        cls.validate_image_format(file)

        # 4. Sanitizar imagen (limpiar metadata)
        file.seek(0)
        sanitized_bytes = cls.sanitize_image(file)

        return sanitized_bytes


def validate_meal_image(file):
    """
    Función de conveniencia para usar en Django forms/serializers.

    Usage en serializer:
        photo = serializers.ImageField(validators=[validate_meal_image])
    """
    try:
        ImageSecurityValidator.validate_and_sanitize(file)
    except ValidationError as e:
        raise ValidationError(f"Imagen inválida: {e}")


# Función auxiliar para obtener info de imagen sin cargarla completamente
def get_image_info(file) -> dict:
    """
    Obtiene información básica de una imagen sin cargarla completamente.
    Útil para logging y debugging.

    Args:
        file: Archivo de imagen

    Returns:
        dict con info básica
    """
    try:
        img = Image.open(file)
        info = {
            'format': img.format,
            'mode': img.mode,
            'size': img.size,
            'width': img.width,
            'height': img.height,
            'file_size_bytes': file.size,
            'file_size_mb': round(file.size / (1024 * 1024), 2)
        }
        file.seek(0)
        return info
    except Exception as e:
        return {'error': str(e)}
