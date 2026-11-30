---
title: Boltzmann分布与softmax
published: 2026-11-30
description: '这不是我们物理化学的梗吗，使用时记得标明出处'
image: ''
tags: [Math, ML, Algorithm]
category: 'ML'
draft: false 
lang: ''
---

### 玻尔兹曼和 softmax

昨天浙大竺院的朋友来我家玩（写作业），看到了他笔记上写的 Boltzmann 分布：
$$
p_i=\frac{e^{-E_i/kT}}{\sum_je^{-E_j/kT}}
$$
其中 $E_i$ 是状态 $i$ 的能量，$T$ 是温度，可以发现 softmax 就是这个形式：
$$
p_i=\frac{e^{z_i}}{\sum_je^{z_j}}
$$
带温度时：
$$
p_i=\frac{e^{z_i/T}}{\sum_je^{z_j/T}}
$$
所以可以说：

> Softmax 是玻尔兹曼分布在“能量等于负 logit、温度归一化为 1”时的特例。

温度的作用：

- $T=1$：普通 softmax；
- $T>1$：分布更平滑，趋向均匀；
- $T<1$：分布更尖锐，更接近 argmax；
- $T→0$：趋向 one-hot，选最大 logit；
- $T→∞$：趋向均匀分布

这和统计物理中温度升高使系统更随机、温度降低使系统趋向低能态是一致的。

### 最大似然与交叉熵

模型对输入 $x$ 输出 $C$ 个 logits：
$$
z=(z_1,...,z_C),\ z_i=f_i(x;\theta)
$$
softmax 的标签都是 one-hot 向量，全是 $(y_1,...,y_C)$ 的形式，其中 $y_C=1$，其余为 0，因此单样本似然就是：
$$
P(y\mid x)=\prod_{i=1}^{C} p_i^{y_i}=p_C
$$
取负对数，得到交叉熵损失：
$$
\mathcal{L}=-\log P(y\mid x)=-\sum_{i=1}^{C} {y_i}\log p_i
$$
再代入 softmax：
$$
\mathcal{L}=-\sum_{i=1}^{C} {y_i}\Bigg(z_i-\log{\sum_je^{z_j}}\Bigg)
$$
由于 $\sum_iy_i=1$：
$$
\mathcal{L}=-\sum_{i=1}^{C} {y_i}z_i+\log\Bigg({\sum_je^{z_j}}\Bigg)^{\sum_iy_i}\\
=-\sum_{i=1}^{C} {y_i}z_i+\log{\sum_je^{z_j}}
$$
记真实类别的 logit $z_y=\sum_i {y_i}z_i$，对数配分函数 $A(z)=\log{\sum_je^{z_j}}$：
$$
\boxed{\mathcal{L}=-z_y+A(z)}
$$
### 交叉熵损失的梯度

对某个 $z_k$ 求偏导：
$$
\frac{\partial\mathcal{L}}{\partial z_k}=-y_k+\frac{z_k}{\sum_je^{z_j}}\\
\boxed{\frac{\partial\mathcal{L}}{\partial z_k}=p_k-y_k}
$$
于是损失的梯度为：
$$
\boxed{\nabla_z\mathcal L=p-y}
$$
温度可以缩放梯度：
$$
\frac{\partial\mathcal{L}}{\partial z_k}=\frac{p_k-y_k}{T}
$$
对参数 $\theta$ 求梯度，由链式法则：
$$
\frac{\partial\mathcal{L}}{\partial \theta}=\sum_{k=1}^C\frac{\partial\mathcal{L}}{\partial z_k}\frac{\partial z_k}{\partial \theta}\\
\frac{\partial\mathcal{L}}{\partial \theta}=\sum_{k=1}^C(p_k-y_k)\frac{\partial z_k}{\partial \theta}
$$
说明每个 logit 的梯度权重是「预测概率减真实标签」

### 当损失不是交叉熵

此时需要直接使用 softmax 的导数：
$$
s_i=\frac{e^{z_i}}{\sum_je^{z_j}}=\mathrm{softmax}(z)\\
\boxed{\frac{\partial s_i}{\partial z_j}=s_i(\delta_{ij}-s_j)}
$$
雅可比矩阵：
$$
\boxed{\frac{\partial s}{\partial z}=\mathrm{diag}(s)-ss^T}
$$
如果上游损失的梯度为 $g=\frac{\partial L}{\partial z}$，对 logits 的梯度就是：
$$
\frac{\partial L}{\partial z}=J^Tg=s\odot(g-(s\cdot g)\bold1)
$$
