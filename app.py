from flask import Flask, render_template, request, jsonify
import os

app = Flask(__name__)
# Configuración para subir archivos
app.config['UPLOAD_FOLDER'] = 'uploads/'

@app.route('/')
def index():
    """Ruta principal que carga la interfaz."""
    return render_template('index.html')

@app.route('/detectar', methods=['POST'])
def detectar_deslizamiento():
    """Ruta para recibir la imagen satelital y ejecutar la IA."""
    if 'sat_image' not in request.files:
        return jsonify({'error': 'No se encontró el archivo'}), 400

    file = request.files['sat_image']
    if file.filename == '':
        return jsonify({'error': 'Archivo no seleccionado'}), 400

    if file:
        # 1. Guardar el archivo (ej: 'uploads/temp_alausi.tif')
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], file.filename)
        file.save(filepath)

        # 2. **AQUÍ VA LA LÓGICA DE TU MODELO DE IA**
        #    Ejecutar modelo(filepath) -> obtener datos geoJSON/polígonos
        #    Simulación de resultados (JSON con coordenadas)a
        resultados_ia = {
            'status': 'success',
            'message': f'Análisis completado para {file.filename}.',
            'detecciones_geojson': {
                'type': 'FeatureCollection',
                'features': [
                    {
                        'type': 'Feature',
                        'geometry': {
                            'type': 'Point', # Usaremos Point temporalmente
                            'coordinates': [-78.887, -2.203] # Cerca de Alausí
                        },
                        'properties': {'confidence': 0.95, 'area_km2': 0.1}
                    }
                ]
            }
        }
        return jsonify(resultados_ia)

if __name__ == '__main__':
    # Asegúrate de crear la carpeta 'uploads' antes de ejecutar
    if not os.path.exists(app.config['UPLOAD_FOLDER']):
        os.makedirs(app.config['UPLOAD_FOLDER'])
    app.run(debug=True)