---
title: 变分推断
published: 2026-12-02
description: ''
image: ''
tags: []
category: ''
draft: false 
lang: ''
---

### 贝叶斯推断

根据贝叶斯公式 ，我们可以从先验概率算出后验概率
$$
P(A|B)=\frac{P(B|A)P(A)}{P(B)} \qquad p(x)=\frac{p(x,z)}{p(z\mid x)}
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

- 共轭先验：只有少数模型对能推出闭式后验，表达能力不够；
- 拉普拉斯近似：是局部近似，遇到偏态、多峰、有界参数时很差；
- MCMC：渐近精确，但每步要扫描全数据、难以判断收敛、在大数据和在线场景下太贵
- 最大似然：丢掉全部不确定度。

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

- $\mathbb E_q[\log p(x,z)]=\int q(z)\log p(x,z)dz$ 在高维无闭式解，期望算不出。
- $\mathcal Q$ 是分布族，即使参数化，目标函数关于参数一般也非凹，没有全局最优保证。

于是可以限制 $\mathcal Q$ 的结构
