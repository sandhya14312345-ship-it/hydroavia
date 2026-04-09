import plyfile

from plyfile import PlyData

plydata = PlyData.read("/home/verababu/Downloads/hydroavia/Backend/plyfiles/69d6451a6bf51145ef05cd5d_original.ply")

# Write as binary
plydata.write("/home/verababu/Downloads/hydroavia/Backend/plyfiles/69d6451a6bf51145ef05cd5d.ply")
