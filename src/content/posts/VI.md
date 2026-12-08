---
title: 变分推断与变分自编码器
published: 2026-12-02
description: '没写完呢'
image: ''
tags: [ML, VAE, VI, Math]
category: 'DL'
draft: false 
lang: ''
---

### 贝叶斯推断

根据贝叶斯公式 ，我们可以从先验概率算出后验概率
$$
P(A|B)=\frac{P(B|A)P(A)}{P(B)}
$$
**贝叶斯推断**是把未知量（参数、隐变量、模型）看成随机变量，用先验分布表达已有信念，再用观测数据通过贝叶斯公式更新为后验分布，并基于后验做估计、预测和决策。
$$
P(\theta|D)=\frac{P(D|\theta)P(\theta)}{P(D)}\\
P(D)=\int P(D|\theta)P(\theta)d\theta
$$
分母叫**边缘似然**或**证据**，在高维时很难计算，但是 $p(θ|D)∝p(D|θ)p(θ)$，分母看成归一化常数，可以绕过积分。

变分推断不仅解决了分母的问题，还优化了证据下界。

### 变分推断

对于后验分布：
$$
p(z\mid x)=\frac{p(x,z)}{p(x)},\qquad p(x)=\int p(x,z)\,\mathrm{d}z
$$
$p(x)$ 是高维积分，一般没有闭式解。处理方法有：

| 方法 | 思路 | 局限 |
|---|---|---|
| 共轭先验 | 选择共轭模型对，推出闭式后验 | 只有少数模型适用，表达能力有限 |
| 拉普拉斯近似 | 在后验众数附近做局部高斯近似 | 遇到偏态、多峰、有界参数时效果差 |
| MCMC | 采样逼近后验，渐近精确 | 每步扫描全数据，收敛难判断，大数据和在线场景代价高 |
| 最大似然 | 点估计 | 丢掉全部不确定性 |

VI 的动机是：把推断变成一个确定性的**优化问题**，用优化算法（坐标上升、随机梯度）替代积分与采样，从而获得可扩展性与速度。

#### 推导

对于任意的 $\int q=1$：
$$
\log p(x)=\log p(x)\int q(z)\mathrm{d}z=\int q(z)\log p(x)\mathrm{d}z\\
=\mathbb E_{q(z)}[\log p(x)]
$$
代入贝叶斯公式得到：
$$
\begin{aligned}\mathbb E_{q}&[\log \frac{p(x,z)}{p(z\mid x)}]\\
&=\mathbb E_{q}\bigg[\log \frac{p(x,z)}{q(z)}\cdot\frac{q(z)}{p(z\mid x)}\bigg]\\
&=\mathbb E_{q}\bigg[\log \frac{p(x,z)}{q(z)}\bigg]+\mathbb E_{q}\bigg[\log\frac{q(z)}{p(z\mid x)}\bigg]
 \end{aligned}
$$
后面正则项是非负的，因此有：
$$
\mathbb E_{q}\bigg[\log \frac{p(x,z)}{q(z)}\bigg]\le \log p(x)
$$
于是前项被称为证据下界 **ELBO**（Evidence Lower BOund），于是：
$$
\log p(x)=\underbrace{\mathbb{E}_q\!\left[\log\frac{p(x,z)}{q(z)}\right]}_{\text{ELBO}(q)}+\underbrace{\mathrm{KL}\!\left(q(z)\,\|\,p(z\mid x)\right)}_{\ge 0}
$$
最大化 ELBO 就可以使其逼近 $\log p(x)$ ，即最小化 KL。
$$
\mathrm{ELBO}(q)=\mathbb E_q\big[\log p(x\mid z)\big]-\mathrm{KL}\big(q(z)\|p(z)\big)
$$
问题变成在分布组 $\mathcal Q$ 上找最优分布：
$$
q^* = \arg\max_{q\in\mathcal Q}\ \Big\{\mathbb E_q[\log p(x,z)]-\mathbb E_q[\log q(z)]\Big\}
$$
但是仍然存在问题：

- $\mathbb E_q[\log p(x,z)]=\int q(z)\log p(x,z)\mathrm{d}z$ 在高维无闭式解，期望算不出。
- $\mathcal Q$ 是分布族，即使参数化，目标函数关于参数一般也非凹，没有全局最优保证。

于是可以限制 $\mathcal Q$ 的结构，或者参数化 $q_\theta$ 并用随机梯度。

### 参数化近似族和随机梯度

最大化 $\mathcal L(\theta)=\mathbb E_{q_\theta}[f(z)]$，其中 $f(z)=\log p(x,z)-\log q_\theta(z)$，很容易想到用梯度上升。
$$
\nabla_\theta\int q_\theta(z)f(z)\,\mathrm{d}z=\int\big(\nabla_\theta q_\theta(z)\big)f(z)\,\mathrm{d}z+\int q_\theta(z)\nabla_\theta f(z)\,\mathrm{d}z
$$

#### 分数函数估计器

第一项，可以用 REINFORCE，经典的对数求导和用基线降低方差：
$$
\nabla_\theta\mathbb E_{q_\theta}[f]
=\int q_\theta(z)\,\nabla_\theta\log q_\theta(z)\,f(z)\,\mathrm{d}z
=\mathbb E_{q_\theta}\big[f(z)\,\nabla_\theta\log q_\theta(z)\big]\\
\mathbb E_{q_\theta}\big[b\,\nabla_\theta\log q_\theta\big]
=b\int q_\theta\nabla_\theta\log q_\theta\,\mathrm{d}z
=b\int\nabla_\theta q_\theta\,\mathrm{d}z
=b\,\nabla_\theta\underbrace{\int q_\theta\,\mathrm{d}z}_{=1}=0
$$
于是得到无偏估计量 $\hat g_b=(f(z)-b)\nabla_\theta\log q_\theta$

#### 重参数化估计器

第二项，需要用到 pathwise 路径导数估计方法。

如果 $q_\theta$ 能从不依赖 $\theta$ 的固定噪声经过一个可微变换得到，就可以彻底绕开"分布随参数移动"这一难点。设
$$
z=g_\theta(\varepsilon),\qquad \varepsilon\sim p(\varepsilon)\ \ (\text{与 }\theta\text{ 无关}),
$$
则 $q_\theta$ 是 $p(\varepsilon)$ 在 $g_\theta$ 下的推前分布，于是
$$
\mathbb E_{q_\theta}[f(z)]=\int f\big(g_\theta(\varepsilon)\big)\,p(\varepsilon)\,\mathrm{d}\varepsilon
$$
现在测度 $p(\varepsilon)$ 与 $\theta$ 无关，由链式法则：
$$
\nabla_\theta\mathbb E_{q_\theta}[f]=\mathbb E_{p(\varepsilon)}\big[\nabla_\theta f(g_\theta(\varepsilon))\big]
=\mathbb E_{p(\varepsilon)}\Big[\big(\nabla_z f(z)\big)^\top \frac{\partial g_\theta(\varepsilon)}{\partial\theta}\Big]\Big|_{z=g_\theta(\varepsilon)}
$$
取 $z=\mu+\sigma\odot\varepsilon$，$\varepsilon\sim\mathcal N(0,I)$，则
$$
\nabla_\mu f=\nabla_z f,\qquad \nabla_\sigma f=\nabla_z f\odot\varepsilon
$$
变分推断的全部误差都来自分布族 $\mathcal Q$ 的限制，而不是来自算法。

### VAE

变分自编码器将随机性“剥离”出来，把采样过程改写成一个确定性的运算
