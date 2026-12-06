#!/usr/bin/env bash
# Descarga el modelo Xenova/multilingual-e5-small (q8) en src/ia/models/ para calcular el índice y para las pruebas.
# 1.º intenta Hugging Face; si la red no lo deja, usa la copia idéntica publicada en npm (dsh-plugin-discover-model@0.1.0).
set -e
cd "$(dirname "$0")"
M=models/Xenova/multilingual-e5-small
SHA=f80102d3f2a1229f387d3c81909990d8945513e347b0eab049f7de3c6f98c193
mkdir -p $M/onnx
if [ -f $M/onnx/model_quantized.onnx ] && echo "$SHA  $M/onnx/model_quantized.onnx" | sha256sum -c --quiet; then echo "Modelo ya descargado"; exit 0; fi
HF=https://huggingface.co/Xenova/multilingual-e5-small/resolve/main
if curl -sfL -o $M/config.json $HF/config.json; then
  for f in tokenizer.json tokenizer_config.json special_tokens_map.json; do curl -sfL -o $M/$f $HF/$f; done
  curl -fL -o $M/onnx/model_quantized.onnx $HF/onnx/model_quantized.onnx
else
  echo "Hugging Face no responde: uso la copia de npm"
  T=$(mktemp -d); (cd $T && npm pack dsh-plugin-discover-model@0.1.0 --silent >/dev/null && tar xzf dsh-plugin-discover-model-0.1.0.tgz)
  cp $T/package/{config.json,tokenizer.json,tokenizer_config.json,special_tokens_map.json} $M/
  cp $T/package/model_quantized.onnx $M/onnx/; rm -rf $T
fi
echo "$SHA  $M/onnx/model_quantized.onnx" | sha256sum -c
