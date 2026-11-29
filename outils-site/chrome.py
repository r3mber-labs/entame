# En-tête, pied et liens de tête du site : source unique = docs/LEGAL/WEB-BETA/habillage.py du dépôt privé de l'app.
# Définir ENTAME_APP = dossier d'un checkout de l'app (branche lot/site-generateur ou postérieure). Ne réécrit aucune page.
import importlib.util, os, pathlib
S = pathlib.Path(__file__).resolve().parents[1]
_p = pathlib.Path(os.environ['ENTAME_APP']) / 'docs/LEGAL/WEB-BETA/habillage.py'
_s = importlib.util.spec_from_file_location('habillage_app', _p); _m = importlib.util.module_from_spec(_s); _s.loader.exec_module(_m)
header, FOOT, HEAD, svg = _m.header, _m.FOOT, _m.HEAD, _m.svg
