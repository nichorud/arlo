import tensorflow as tf
K=tf.keras
def build(S=192,heads=None):
    m=K.applications.MobileNetV2(input_shape=(S,S,3) if S in(96,128,160,192,224) else None,alpha=.5,include_top=False,weights=None)
    m.load_weights('mn.h5');return m
if __name__=='__main__':
    m=build();print(m.count_params(),[ (l.name,l.output.shape) for l in m.layers if l.name.endswith('_add') or 'out' in l.name or l.name=='Conv_1'])
